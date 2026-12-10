// Independently authored educational working drafts; review before use.
export const caseDrafts = {
 "lab-01": {
  "id": "lab-01",
  "sourceId": "lab",
  "title": "ยากันชักกับยารักษาเชื้อรา",
  "pages": "3–4",
  "topic": "Epilepsy",
  "skill": "drug_interaction",
  "sourceUnit": "Epilepsy 1",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "DailyMed · Itraconazole",
    "url": "https://dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=6242b7ad-eaa0-a524-b6e0-ec33e63407db",
    "locator": "Drug Interactions, Table 2: drugs that decrease itraconazole concentrations, Anticonvulsants — Phenytoin"
   }
  ],
  "key": "lab-01",
  "prompt": "หลังหยุดชัก ทีมรักษาพิจารณาใช้ phenytoin ต่อในผู้ที่กำลังรับ itraconazole ข้อใดควรนำเข้าหารือก่อนวางแผนระยะยาว?",
  "options": [
   {
    "text": "การควบคุมชักที่ดีจะยืนยันผลของยาต้านเชื้อราด้วย",
    "rationale": "ผลต่อโรคชักและการตอบสนองของเชื้อราต้องประเมินแยกกัน"
   },
   {
    "text": "การเหนี่ยวนำเอนไซม์อาจลดการได้รับ itraconazole จนรักษาเชื้อราไม่ได้ผล",
    "rationale": "phenytoin เหนี่ยวนำเอนไซม์ ทำให้ผู้ป่วยได้รับ itraconazole ลดลง ฉลากชนิดแคปซูลจัดยาคู่นี้เป็นกลุ่มที่ไม่แนะนำให้ใช้ จึงต้องหารือผู้สั่งเรื่องทางเลือก"
   },
   {
    "text": "การแยกเวลากินคนละมื้อจะแก้ปฏิกิริยานี้ได้ทั้งหมด",
    "rationale": "การแยกมื้อไม่แก้ผลจากการเหนี่ยวนำเอนไซม์"
   }
  ],
  "correct": 1,
  "clinicalNote": "คำถามประเมินแผนระยะยาวหลังหยุดชัก ฉลาก itraconazole ชนิดแคปซูลระบุว่าไม่แนะนำ phenytoin ในช่วง 2 สัปดาห์ก่อนและระหว่างการใช้ itraconazole เภสัชกรควรประสานผู้รักษาเพื่อวางแผนโดยไม่ให้ผู้ป่วยหยุดยากันชักเอง",
  "issues": [],
  "independentApproval": false
 },
 "lab-02": {
  "id": "lab-02",
  "sourceId": "lab",
  "title": "ชักต่อเนื่องและคำสั่งยาฉีด",
  "pages": "5–6",
  "topic": "Status epilepticus",
  "skill": "medication_safety",
  "sourceUnit": "Status epilepticus 2",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "DailyMed · Phenytoin Sodium Injection",
    "url": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=a52cf1bd-dc1f-47be-aba8-29066d9a50fb",
    "locator": "Dosage and Administration: adult dosage, intravenous administration / infusion, dextrose incompatibility and normal saline"
   },
   {
    "title": "NICE NG217 · Status epilepticus",
    "url": "https://www.nice.org.uk/guidance/ng217/chapter/treating-status-epilepticus-repeated-or-cluster-seizures-and-prolonged-seizures",
    "locator": "7.1 · Convulsive status epilepticus"
   }
  ],
  "key": "lab-02",
  "prompt": "ผู้ป่วยชักต่อเนื่องโดยพบความผิดปกติของน้ำตาลและโซเดียม เภสัชกรเห็นคำสั่งผสม phenytoin sodium injection ใน dextrose ข้อใดเหมาะที่สุด?",
  "options": [
   {
    "text": "รอผลสแกนสมองก่อนแจ้งปัญหาความเข้ากันได้",
    "rationale": "ความเข้ากันได้ของคำสั่งยาเป็นประเด็นที่แจ้งได้ทันที"
   },
   {
    "text": "ให้ทีมฉุกเฉินหยุดใช้คำสั่งผสมดังกล่าว ทวนสารละลายที่เข้ากันได้และอัตราการให้ พร้อมแก้ปัจจัยเมแทบอลิกที่กระตุ้นชัก",
    "rationale": "phenytoin sodium injection เสี่ยงตกตะกอนใน dextrose ฉลากระบุ normal saline สำหรับการเจือจางเมื่อให้แบบ infusion การแก้ภาวะน้ำตาลต่ำต้องทำควบคู่โดยวิธีที่เหมาะสม"
   },
   {
    "text": "ยอมรับสารละลายเดิมเพราะผลน้ำตาลต่ำ",
    "rationale": "การแก้น้ำตาลต่ำไม่ทำให้สารละลายนี้เข้ากันได้กับ phenytoin sodium"
   }
  ],
  "correct": 1,
  "clinicalNote": "คำตอบอ้างถึง phenytoin sodium โดยเฉพาะ ต้องแยกจาก fosphenytoin",
  "issues": [
   "ต้นฉบับระบุชื่อและขนาด sulfonylurea ที่ควรตรวจชื่อผลิตภัณฑ์และขนาดอีกครั้งก่อนใช้สอนเชิงตัวเลข"
  ],
  "independentApproval": false
 },
 "lab-03": {
  "id": "lab-03",
  "sourceId": "lab",
  "title": "ชักซ้ำขณะให้อาหารทางสาย",
  "pages": "7",
  "topic": "Post-stroke epilepsy",
  "skill": "medication_safety",
  "sourceUnit": "Epilepsy 3 · ทบทวนใบสั่งยา",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS SPS · Enteral feed interactions",
    "url": "https://sps.nhs.uk/articles/managing-interactions-between-medicines-and-enteral-feeds/",
    "locator": "Phenytoin"
   }
  ],
  "key": "lab-03",
  "prompt": "ผู้ใช้ phenytoin ทางสายให้อาหารมีอาการชักซ้ำ ผู้ดูแลผสมยาพร้อมอาหารทุกครั้ง ประเด็นใดควรตรวจเป็นอันดับต้น?",
  "options": [
   {
    "text": "เพิ่มขนาดยาโดยไม่ตรวจวิธีให้",
    "rationale": "เมื่อแก้ปัญหาวิธีให้ภายหลัง ระดับยาอาจสูงเกินเป้าหมาย"
   },
   {
    "text": "สรุปว่าผู้ดูแลลืมให้ยาแน่นอน",
    "rationale": "การให้ยาสม่ำเสมอและการได้รับยาเพียงพอเป็นคนละประเด็น"
   },
   {
    "text": "ทบทวนเวลายาและอาหาร วิธีให้ทางสาย และระดับยาเมื่อมีข้อบ่งชี้",
    "rationale": "อาหารทางสายสัมพันธ์กับการดูดซึม phenytoin ที่ลดลง แนวทางแนะนำแยกการให้และติดตามผล"
   }
  ],
  "correct": 2,
  "clinicalNote": "ร่วมประเมินสาเหตุชักอื่นและเลือกช่วงติดตามให้เหมาะกับผู้ป่วย",
  "issues": [
   "ลำดับสัปดาห์และเดือนในประวัติไม่สอดคล้องกัน จึงไม่ใช้ตัดสินวันเริ่มชัก"
  ],
  "independentApproval": false
 },
 "lab-04": {
  "id": "lab-04",
  "sourceId": "lab",
  "title": "โปรแลกตินสูงระหว่างรักษาจิตเภท",
  "pages": "8–13",
  "topic": "Schizophrenia",
  "skill": "monitoring",
  "sourceUnit": "Schizophrenia 1",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "DailyMed · RISPERDAL",
    "url": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=01859e07-1262-4cc6-b7ed-5a273cbf0c36",
    "locator": "Warnings: hyperprolactinemia; drug interactions: fluoxetine"
   }
  ],
  "key": "lab-04",
  "prompt": "ผู้ใช้ risperidone มีประจำเดือนขาด โปรแลกตินสูง และกังวลเรื่องกระดูก ข้อใดสอดคล้องกับความปลอดภัยของยามากที่สุด?",
  "options": [
   {
    "text": "ประเมินความสัมพันธ์กับยาและสาเหตุอื่น พร้อมหารือผู้รักษาเรื่องปรับแผน",
    "rationale": "risperidone เพิ่มโปรแลกตินได้ และควรคำนึงถึงปฏิกิริยาร่วมกับ fluoxetine"
   },
   {
    "text": "หยุดยาทุกชนิดทันทีโดยผู้ป่วยปรับเอง",
    "rationale": "อาจทำให้อาการทางจิตกลับกำเริบ ควรวางแผนร่วมกับทีมรักษา"
   },
   {
    "text": "ใช้การควบคุมอาการทางจิตแทนการติดตามอาการทางกาย",
    "rationale": "การควบคุมอาการกับการเฝ้าระวังผลไม่พึงประสงค์ต้องทำคู่กัน"
   }
  ],
  "correct": 0,
  "clinicalNote": "เมื่อประเมินโปรแลกตินสูง ควรทบทวนยาทั้งหมดและประเมินสาเหตุอื่นตามบริบท",
  "issues": [],
  "independentApproval": false
 },
 "lab-05": {
  "id": "lab-05",
  "sourceId": "lab",
  "title": "ปฏิกิริยาระหว่างยากันชักกับยาจิตเวช",
  "pages": "14–21",
  "topic": "Schizophrenia",
  "skill": "drug_interaction",
  "sourceUnit": "Schizophrenia · ใบสั่งยา quetiapine/phenytoin",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "DailyMed · SEROQUEL",
    "url": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=8ae62aaf-f8c5-417f-baac-0098369ca322",
    "locator": "Drug interactions · CYP3A4 inducers, phenytoin"
   }
  ],
  "key": "lab-05",
  "prompt": "ใบสั่งยาระบุ quetiapine ร่วมกับ phenytoin แต่ไม่มีข้อมูลอาการทางจิตล่าสุด ข้อใดเป็นปัญหาที่ควรประเมิน?",
  "options": [
   {
    "text": "phenytoin ทำให้ quetiapine สะสมจากการยับยั้ง CYP3A4 เป็นหลัก",
    "rationale": "ทิศทางปฏิกิริยากับ phenytoin เป็นการเหนี่ยวนำ ไม่ใช่การยับยั้ง"
   },
   {
    "text": "ผลตรวจไตปกติจะตัดปฏิกิริยาระหว่างยานี้ได้",
    "rationale": "กลไกสำคัญเกี่ยวข้องกับการเปลี่ยนแปลงยาผ่านเอนไซม์"
   },
   {
    "text": "phenytoin อาจเพิ่มการกำจัด quetiapine และลดผลของยา",
    "rationale": "การเหนี่ยวนำ CYP3A4 ทำให้การได้รับ quetiapine ลดลง การเปลี่ยนแผนต้องติดตามใกล้ชิด"
   }
  ],
  "correct": 2,
  "clinicalNote": "พิจารณาความร่วมมือในการใช้ยา อาการ และการเปลี่ยนยาร่วมก่อนปรับขนาด ใบสั่งยาเพียงอย่างเดียวไม่ยืนยันว่าเคยควบคุมอาการล้มเหลว",
  "issues": [],
  "independentApproval": false
 },
 "lab-06": {
  "id": "lab-06",
  "sourceId": "lab",
  "title": "อาการทางเพศหลังเริ่มยาต้านเศร้า",
  "pages": "22–25",
  "topic": "Major depressive disorder",
  "skill": "adverse_effect",
  "sourceUnit": "Major depressive disorders 1",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "DailyMed · Sertraline",
    "url": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=957ba196-0b9b-4cda-bd15-28357ced8d2f",
    "locator": "Warnings · sexual dysfunction"
   },
   {
    "title": "NICE NG222 · Depression in adults",
    "url": "https://www.nice.org.uk/guidance/ng222/chapter/recommendations",
    "locator": "Starting antidepressant medication; reviewing response and side effects"
   }
  ],
  "key": "lab-06",
  "prompt": "ผู้รับ sertraline รายงานสมรรถภาพทางเพศเปลี่ยนไป ข้อใดเป็นการประเมินที่เหมาะสม?",
  "options": [
   {
    "text": "ถามอาการก่อนเริ่มยา ลำดับเวลา อาการซึมเศร้า และผลต่อการใช้ยา",
    "rationale": "ภาวะซึมเศร้าและ SSRI ต่างส่งผลต่อการทำงานทางเพศ การซักประวัติช่วยวางแผนร่วมกัน"
   },
   {
    "text": "รอให้ผู้ป่วยหยุดยาก่อนจึงสอบถาม",
    "rationale": "ควรหารือผลที่รบกวนคุณภาพชีวิตตั้งแต่เริ่มพบปัญหา"
   },
   {
    "text": "ยืนยันสาเหตุจากยาเพียงเพราะเกิดขณะใช้ยา",
    "rationale": "ความสัมพันธ์ตามเวลาอย่างเดียวไม่ตัดสาเหตุอื่น"
   }
  ],
  "correct": 0,
  "clinicalNote": "ทบทวนความปลอดภัยด้านอารมณ์และความคิดทำร้ายตนเองระหว่างติดตามด้วย",
  "issues": [],
  "independentApproval": false
 },
 "lab-07": {
  "id": "lab-07",
  "sourceId": "lab",
  "title": "ลิเทียมเมื่อมีการเพิ่มยาลดความดัน",
  "pages": "26–28",
  "topic": "Bipolar disorder",
  "skill": "drug_interaction",
  "sourceUnit": "Mood disorders 2 · ใบสั่งยา",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "DailyMed · Lithium Carbonate",
    "url": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=a8f37c66-0b88-4f7c-e053-2995a90a4dea",
    "locator": "Drug interactions · renin–angiotensin system antagonists and serum lithium monitoring"
   }
  ],
  "key": "lab-07",
  "prompt": "ผู้รับ lithium เดิมได้รับ enalapril เพิ่ม ข้อมูลใดสำคัญที่สุดในการติดตามหลังเปลี่ยนยา?",
  "options": [
   {
    "text": "บันทึกความดันอย่างเดียว",
    "rationale": "ความดันไม่สามารถใช้ประมาณระดับ lithium ในเลือดได้"
   },
   {
    "text": "ระดับ lithium การทำงานของไต และอาการที่สอดคล้องกับพิษจากยา",
    "rationale": "ยาที่มีผลต่อระบบ renin–angiotensin อาจทำให้ระดับ lithium สูงขึ้น"
   },
   {
    "text": "ระดับ lithium ครั้งก่อนเพียงค่าเดียว",
    "rationale": "ผลเดิมไม่สะท้อนสภาวะหลังเพิ่มยาที่มีปฏิกิริยา"
   }
  ],
  "correct": 1,
  "clinicalNote": "ตรวจสภาวะขาดน้ำและระยะเวลาหลังให้ยาก่อนตีความผลเลือด",
  "issues": [
   "จำนวนเม็ดยาที่ระบุในใบสั่งกับความถี่และวันนัดไม่ลงตัว ควรทวนจำนวนจริง"
  ],
  "independentApproval": false
 },
 "lab-08": {
  "id": "lab-08",
  "sourceId": "lab",
  "title": "ทบทวนความปลอดภัยในไบโพลาร์ระยะซึมเศร้า",
  "pages": "29–30",
  "topic": "Bipolar I depression",
  "skill": "patient_assessment",
  "sourceUnit": "Mood disorders 3",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG185 · Bipolar disorder",
    "url": "https://www.nice.org.uk/guidance/cg185/chapter/recommendations",
    "locator": "Assessing and managing risk; managing bipolar depression in adults"
   },
   {
    "title": "CANMAT/ISBD — Recommendations for bipolar disorder and 2023 update",
    "url": "https://pubmed.ncbi.nlm.nih.gov/38695002/",
    "locator": "2023 update: acute bipolar depression, safety and treatment selection; PubMed links full text"
   }
  ],
  "key": "lab-08",
  "prompt": "ผู้เคยมี manic episode มีภาวะซึมเศร้าร่วมกับความเสี่ยงทำร้ายตนเอง และประวัติยาหลายรายการ สิ่งใดสำคัญที่สุด?",
  "options": [
   {
    "text": "ใช้คะแนนซึมเศร้าเพียงอย่างเดียวตัดสินว่าเป็น unipolar depression",
    "rationale": "ประวัติ mania เปลี่ยนการวินิจฉัยและแนวทางรักษา"
   },
   {
    "text": "รอดูผลยาต้านเศร้าตามนัดปกติโดยไม่ประเมินความปลอดภัย",
    "rationale": "ไม่เหมาะเมื่อมีความเสี่ยงทำร้ายตนเอง"
   },
   {
    "text": "ประเมินความปลอดภัยเร่งด่วนและให้ทีมจิตเวชทวนแผนรักษาระยะซึมเศร้าของ bipolar I",
    "rationale": "ความเสี่ยงเฉียบพลันต้องได้รับการดูแลทันที และ antidepressant เดี่ยวไม่ใช่แผนมาตรฐานสำหรับ bipolar I depression"
   }
  ],
  "correct": 2,
  "clinicalNote": "รายการยาเดิมและใบสั่งระหว่างนอนโรงพยาบาลควรทำ medication reconciliation ก่อนประเมินสูตรยา",
  "issues": [],
  "independentApproval": false
 },
 "lab-09": {
  "id": "lab-09",
  "sourceId": "lab",
  "title": "เลือกแนวทางรักษาความวิตกกังวลที่กระทบชีวิต",
  "pages": "31–32",
  "topic": "Generalised anxiety disorder",
  "skill": "treatment_selection",
  "sourceUnit": "Anxiety and sleep 1",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG113 · Generalised anxiety and panic disorders",
    "url": "https://www.nice.org.uk/guidance/cg113/chapter/recommendations",
    "locator": "GAD step 3 and panic disorder: psychological interventions, antidepressants and benzodiazepines"
   }
  ],
  "key": "lab-09",
  "prompt": "เมื่อความกังวลหลายเรื่องต่อเนื่องจนรบกวนงาน ควรใช้ข้อมูลใดวางแผนร่วมกับผู้ป่วย?",
  "options": [
   {
    "text": "ระดับผลกระทบ โรคร่วม และความต้องการต่อ CBT หรือยาที่มีหลักฐาน",
    "rationale": "การเลือกการรักษาขั้นเข้มข้นพิจารณาทั้งจิตบำบัดหรือยาและความต้องการของผู้ป่วย"
   },
   {
    "text": "เลือก benzodiazepine ระยะยาวเป็นลำดับแรกทุกราย",
    "rationale": "แนวทางจำกัดการใช้ใน GAD ไว้เฉพาะสถานการณ์วิกฤตระยะสั้น"
   },
   {
    "text": "คะแนนคัดกรองเพียงอย่างเดียวเพื่อเลือกยาอัตโนมัติ",
    "rationale": "คะแนนเป็นส่วนหนึ่งของการประเมินแต่ไม่บอกข้อห้าม โรคร่วม หรือความต้องการ"
   }
  ],
  "correct": 0,
  "clinicalNote": "คะแนนคัดกรองสูงควรนำไปสู่การประเมินเชิงคลินิกและการติดตามการทำงานประจำวัน",
  "issues": [],
  "independentApproval": false
 },
 "lab-10": {
  "id": "lab-10",
  "sourceId": "lab",
  "title": "ตรวจแผนเปลี่ยนยา serotonergic",
  "pages": "33",
  "topic": "Generalised anxiety disorder",
  "skill": "medication_reconciliation",
  "sourceUnit": "Anxiety and sleep 2 · ใบสั่งที่หนึ่ง",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS SPS · SSRIs to other antidepressants",
    "url": "https://sps.nhs.uk/articles/ssris-to-other-antidepressants-switching-in-adults/",
    "locator": "SNRIs · switching from fluoxetine"
   },
   {
    "title": "NICE CG113 · Generalised anxiety and panic disorders",
    "url": "https://www.nice.org.uk/guidance/cg113/chapter/recommendations",
    "locator": "GAD step 3 and panic disorder: psychological interventions, antidepressants and benzodiazepines"
   }
  ],
  "key": "lab-10",
  "prompt": "ใบสั่งยาสำหรับผู้มีอาการกังวลระบุ fluoxetine และ venlafaxine พร้อมกัน แต่ไม่ระบุแผนเปลี่ยนยา เภสัชกรควรทำอย่างไร?",
  "options": [
   {
    "text": "เพิ่มยานอนหลับเพื่อป้องกันปฏิกิริยา",
    "rationale": "ยากล่อมประสาทไม่ได้แก้ปฏิกิริยาทางเภสัชวิทยาระหว่างยาต้านเศร้า"
   },
   {
    "text": "ทวนกับผู้สั่งยาว่าต้องการเปลี่ยนหรือใช้ร่วม และตรวจลำดับเวลาที่เหมาะสม",
    "rationale": "fluoxetine และ metabolite อยู่ในร่างกายนาน จึงต้องคำนึงถึงปฏิกิริยาและความเสี่ยง serotonergic ระหว่างเปลี่ยนยา"
   },
   {
    "text": "แยกเช้า–เย็นแล้วถือว่าไม่มีปฏิกิริยาระหว่างยา",
    "rationale": "ครึ่งชีวิตยานานกว่าช่วงเวลาที่แยกกินมาก"
   }
  ],
  "correct": 1,
  "clinicalNote": "ควรทวนขนาด lorazepam ทั้งแบบประจำและตามจำเป็นในใบเดียวกันด้วย",
  "issues": [],
  "independentApproval": false
 },
 "lab-11": {
  "id": "lab-11",
  "sourceId": "lab",
  "title": "เริ่มยาสำหรับ panic disorder",
  "pages": "34",
  "topic": "Panic disorder",
  "skill": "counseling",
  "sourceUnit": "Anxiety and sleep 2 · ใบสั่งที่สอง",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG113 · Generalised anxiety and panic disorders",
    "url": "https://www.nice.org.uk/guidance/cg113/chapter/recommendations",
    "locator": "GAD step 3 and panic disorder: psychological interventions, antidepressants and benzodiazepines"
   }
  ],
  "key": "lab-11",
  "prompt": "เมื่อเริ่มยาต้านเศร้าเพื่อป้องกัน panic attack ข้อความใดควรใช้แนะนำผู้ป่วย?",
  "options": [
   {
    "text": "ผลรักษาต้องใช้เวลาและระยะแรกความวิตกอาจเพิ่มชั่วคราว จึงควรนัดติดตาม",
    "rationale": "การอธิบายผลช่วงต้นช่วยให้ผู้ป่วยเข้าใจอาการและติดต่อทีมได้หากทนยาไม่ได้"
   },
   {
    "text": "กินเฉพาะตอนใจสั่นเพื่อหยุดอาการทันที",
    "rationale": "การใช้ยาต้านเศร้าป้องกัน panic ต้องอาศัยการใช้สม่ำเสมอ"
   },
   {
    "text": "หากสัปดาห์แรกยังมีอาการ แสดงว่าการวินิจฉัยผิด",
    "rationale": "หนึ่งสัปดาห์ไม่พอประเมินประสิทธิผลเต็มที่"
   }
  ],
  "correct": 0,
  "clinicalNote": "ตรวจความเหมาะสมของขนาดเริ่มต้น การติดตาม และเหตุผล/ช่วงเวลาของยากดประสาทร่วม",
  "issues": [],
  "independentApproval": false
 },
 "lab-12": {
  "id": "lab-12",
  "sourceId": "lab",
  "title": "ง่วงกลางวันในผู้สูงอายุที่รักษานอนไม่หลับ",
  "pages": "35",
  "topic": "Insomnia",
  "skill": "monitoring",
  "sourceUnit": "Anxiety and sleep 3",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "American College of Physicians · Chronic Insomnia",
    "url": "https://doi.org/10.7326/M15-2175",
    "locator": "Recommendation 1 · CBT-I as initial therapy"
   },
   {
    "title": "NICE NG215 · Medicines associated with dependence",
    "url": "https://www.nice.org.uk/guidance/ng215/chapter/recommendations",
    "locator": "Dose reduction when withdrawing benzodiazepines"
   },
   {
    "title": "American Academy of Sleep Medicine — behavioral treatments for chronic insomnia",
    "url": "https://pubmed.ncbi.nlm.nih.gov/33164742/",
    "locator": "Recommendations: multicomponent cognitive behavioral therapy for chronic insomnia in adults"
   }
  ],
  "key": "lab-12",
  "prompt": "ผู้สูงอายุรู้สึกมึนตอนกลางวันหลังเริ่มยาช่วยนอนและยังหลับยาก แผนใดเหมาะกับการทบทวน?",
  "options": [
   {
    "text": "ดูระยะเวลาหลับเพิ่มขึ้นเพียงอย่างเดียว",
    "rationale": "การทำงานและความปลอดภัยขณะตื่นเป็นเป้าหมายสำคัญ"
   },
   {
    "text": "เพิ่มยากดประสาทตามอาการทุกคืนโดยยังไม่ทบทวนสาเหตุ",
    "rationale": "อาจเพิ่มภาระง่วงซึมและผลเสียต่อการทำกิจวัตร"
   },
   {
    "text": "ทบทวนยาที่ทำให้ง่วง ปัจจัยรบกวนการนอน และพิจารณา CBT-I สำหรับอาการเรื้อรัง",
    "rationale": "CBT-I เป็นแนวทางเริ่มต้นที่มีหลักฐานและควรประเมินผลกระทบจากยาร่วมกัน"
   }
  ],
  "correct": 2,
  "clinicalNote": "ประเมินโรคร่วม สารกระตุ้น และความเสี่ยงล้มก่อนตัดสินใจปรับยารายบุคคล",
  "issues": [],
  "independentApproval": false
 },
 "lab-13": {
  "id": "lab-13",
  "sourceId": "lab",
  "title": "ข้อมูลเคสการใช้สารที่ต้องขอเพิ่ม",
  "pages": "36",
  "topic": "Substance use assessment",
  "skill": "history_taking",
  "sourceUnit": "Substance use 1 · เวชระเบียนให้ในห้องเรียน",
  "status": "needs-review",
  "verification": "needs-review",
  "refs": [
   {
    "title": "WHO · ASSIST",
    "url": "https://www.who.int/teams/mental-health-and-substance-use/alcohol-drugs-and-addictive-behaviours/assist",
    "locator": "การคัดกรองการใช้สารแต่ละประเภทและผลกระทบ"
   }
  ],
  "key": "lab-13",
  "prompt": "จากหน้าปฏิบัติการส่วนนี้เพียงหน้าเดียว สามารถสรุปได้หรือไม่ว่าสารชนิดใดเป็นต้นเหตุและต้องให้ยาใด?",
  "options": [
   {
    "text": "แอลกอฮอล์",
    "rationale": "ไม่มีประวัติการใช้ เวลาล่าสุด อาการ หรือการตรวจที่ยืนยัน"
   },
   {
    "text": "สารกลุ่มโอปิออยด์",
    "rationale": "ไม่มีข้อมูลผู้ป่วยให้ประเมินข้อวินิจฉัยนี้"
   },
   {
    "text": "สารกระตุ้น",
    "rationale": "หัวข้อกว้างไม่ได้ยืนยันชนิดสารของผู้ป่วย กรณีที่สองไม่ใช่เวชระเบียนของกรณีแรก"
   }
  ],
  "correct": null,
  "clinicalNote": "ต้องขอเวชระเบียนที่อาจารย์แจกในคาบก่อนกำหนดเฉลย การประเมินต้องระบุชนิดสาร ประวัติการใช้ อาการ และความปลอดภัย",
  "issues": [
   "หน้า 36 ระบุว่าจะแจกประวัติผู้ป่วยเพิ่มเติมในการปฏิบัติการ จึงไม่กำหนดสารหรือสูตรยา"
  ],
  "independentApproval": false
 },
 "lab-14": {
  "id": "lab-14",
  "sourceId": "lab",
  "title": "ทบทวนยาหลังอาการโรคจิตจากสารกระตุ้นสงบ",
  "pages": "37",
  "topic": "Stimulant-induced psychosis",
  "skill": "medication_reconciliation",
  "sourceUnit": "Substance use 2 · ใบสั่งจำหน่าย",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "ASAM/AAAP · Stimulant Use Disorder",
    "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11105801/",
    "locator": "Management of stimulant-induced psychosis and taper following remission"
   },
   {
    "title": "NICE NG215 · Medicines associated with dependence",
    "url": "https://www.nice.org.uk/guidance/ng215/chapter/recommendations",
    "locator": "Dose reduction when withdrawing benzodiazepines"
   }
  ],
  "key": "lab-14",
  "prompt": "เมื่ออาการสงบลง ใบสั่งกลับบ้านยังมี antipsychotic และ benzodiazepine หลายรายการ ข้อใดเหมาะที่สุด?",
  "options": [
   {
    "text": "ทวนเป้าหมาย ระยะเวลา และความซ้ำซ้อนของยาแต่ละรายการ พร้อมติดตามอาการกลับเป็นซ้ำ",
    "rationale": "ควรแยกการรักษาอาการเฉียบพลันจากแผนหลังอาการสงบ และประเมินความจำเป็นต่อเนื่องเป็นรายบุคคล"
   },
   {
    "text": "ยกเลิกการติดตามการใช้สารหลังอาการทางจิตดีขึ้น",
    "rationale": "การดูแลการใช้สารและป้องกันการกลับเป็นซ้ำยังจำเป็น"
   },
   {
    "text": "ใช้ยาทั้งหมดต่อไปไม่มีกำหนดหากจำหน่ายจากโรงพยาบาลได้",
    "rationale": "สถานะจำหน่ายไม่ได้ยืนยันความจำเป็นของยาทุกตัวระยะยาว"
   }
  ],
  "correct": 0,
  "clinicalNote": "เมื่อสงสัยโรคจิตที่สัมพันธ์กับสาร แนวทางเสนอพิจารณาค่อยลด antipsychotic หลังอาการทุเลา ภายใต้ผู้รักษา",
  "issues": [],
  "independentApproval": false
 },
 "lab-15": {
  "id": "lab-15",
  "sourceId": "lab",
  "title": "ประวัติลมชักกับทางเลือกช่วยเลิกบุหรี่",
  "pages": "38–39",
  "topic": "Tobacco dependence",
  "skill": "contraindication",
  "sourceUnit": "Substance use 3",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Zyban (bupropion) — Summary of Product Characteristics",
    "url": "https://www.medicines.org.uk/emc/product/3827/smpc",
    "locator": "4.1 smoking cessation and 4.3 contraindications: current seizure disorder or any history of seizures"
   },
   {
    "title": "WHO · Clinical treatment guideline for tobacco cessation in adults",
    "url": "https://www.who.int/publications/i/item/9789240096431",
    "locator": "Behavioural support and pharmacological interventions"
   }
  ],
  "key": "lab-15",
  "prompt": "ผู้ต้องการเลิกบุหรี่มีโรคลมชักที่ได้รับยาควบคุมอยู่ ควรคัดกรองข้อห้ามสำคัญของยาใด?",
  "options": [
   {
    "text": "นิโคตินทดแทนทุกชนิดเพราะมีข้อห้ามเดียวกันเสมอ",
    "rationale": "ข้อห้ามเฉพาะที่ถามเป็นของ bupropion การพิจารณานิโคตินทดแทนต้องประเมินปัจจัยของผลิตภัณฑ์นั้น"
   },
   {
    "text": "การให้คำปรึกษาพฤติกรรม",
    "rationale": "โรคลมชักไม่ได้จำกัดการช่วยวางแผนรับมือความอยากบุหรี่ด้วยวิธีพฤติกรรม"
   },
   {
    "text": "Bupropion",
    "rationale": "โรคลมชักเป็นข้อห้าม แม้ว่ารับประทานยาควบคุมอาการอยู่"
   }
  ],
  "correct": 2,
  "clinicalNote": "ทวนความพร้อมเลิก ระดับการพึ่งพานิโคติน โรคร่วม และความพึงพอใจก่อนเลือกวิธีช่วย",
  "issues": [
   "มีเพียงช่วงจำนวนมวนต่อวันและไม่ได้ตอบแบบประเมินครบทีละข้อ จึงไม่ใส่คะแนน Fagerström ที่แน่นอน"
  ],
  "independentApproval": false
 },
 "lab-16": {
  "id": "lab-16",
  "sourceId": "lab",
  "title": "ค้นหาสาเหตุที่แก้ไขได้ในภาวะสมองเสื่อม",
  "pages": "40–42",
  "topic": "Alzheimer disease",
  "skill": "patient_assessment",
  "sourceUnit": "Dementia and Parkinson 1",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG97 · Dementia",
    "url": "https://www.nice.org.uk/guidance/ng97/chapter/recommendations",
    "locator": "1.7 Managing non-cognitive symptoms; structured assessment of distress"
   }
  ],
  "key": "lab-16",
  "prompt": "ผู้ดูแลรายงานว่าผู้มีโรคอัลไซเมอร์เริ่มเฉยเมยและนอนไม่หลับ การประเมินลำดับต้นคือข้อใด?",
  "options": [
   {
    "text": "เริ่มยาต้านโรคจิตทุกรายที่ไม่นอน",
    "rationale": "ยากลุ่มนี้ต้องพิจารณาตามอาการและประโยชน์เทียบความเสี่ยง"
   },
   {
    "text": "ประเมินความเจ็บป่วย ปวด ยา สิ่งแวดล้อม และผลต่อผู้ดูแล",
    "rationale": "การประเมินอย่างมีโครงสร้างช่วยค้นหาสาเหตุของพฤติกรรมก่อนให้การรักษา"
   },
   {
    "text": "ใช้คะแนนความจำเพียงอย่างเดียวเพื่อระบุสาเหตุการนอนไม่หลับ",
    "rationale": "คะแนนความจำไม่สามารถบอกปัจจัยทางกายหรือสิ่งแวดล้อมได้"
   }
  ],
  "correct": 1,
  "clinicalNote": "พิจารณาโรคร่วมและความสามารถทำกิจวัตรร่วมกับคะแนนทดสอบความจำ",
  "issues": [],
  "independentApproval": false
 },
 "lab-17": {
  "id": "lab-17",
  "sourceId": "lab",
  "title": "อาการเกือบเป็นลมระหว่างใช้ donepezil",
  "pages": "42",
  "topic": "Alzheimer disease",
  "skill": "medication_safety",
  "sourceUnit": "Dementia and Parkinson 2 · ใบสั่งยา",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Medsafe · Donepezil, syncope and beta blockade",
    "url": "https://medsafe.govt.nz/profs/PUArticles/Sept2013Donepezil.htm",
    "locator": "Syncope, heart block and beta-adrenergic blockade"
   },
   {
    "title": "American Heart Association — Adult Bradycardia With a Pulse Algorithm (2025)",
    "url": "https://professional.heart.org/en/-/media/CPR-Files/CPR-Guidelines-Files/2025-Algorithms/Algorithm-ACLS-Bradycardia-250514.pdf",
    "locator": "Cardiopulmonary compromise; hypotension, acutely altered mental status, and ECG"
   }
  ],
  "key": "lab-17",
  "prompt": "ผู้ป่วยเริ่มเกือบเป็นลมและชีพจรช้าลงขณะใช้ donepezil ร่วมกับ beta-blocker ควรพิจารณาอะไร?",
  "options": [
   {
    "text": "ประเมินชีพจร การนำไฟฟ้าหัวใจ และผลร่วมของยาก่อนปรับยา",
    "rationale": "donepezil อาจชะลอการนำไฟฟ้า ผลต่อชีพจรอาจสำคัญเมื่อมี beta-blocker ร่วม"
   },
   {
    "text": "เพิ่ม donepezil ทันทีหากยังมีอาการลืม",
    "rationale": "ควรประเมินอาการหน้ามืดและชีพจรช้าก่อน"
   },
   {
    "text": "สรุปว่าอาการเกิดจากสมองเสื่อมโดยไม่ตรวจชีพจร",
    "rationale": "อาการเกือบหมดสติอาจสัมพันธ์กับหัวใจและยา"
   }
  ],
  "correct": 0,
  "clinicalNote": "เมื่อเกือบเป็นลมร่วมกับชีพจรช้า ให้ประเมินโดยแพทย์อย่างเร่งด่วน หากยังมีอาการ ไหลเวียนไม่คงที่ หรือระดับความรู้สึกตัวเปลี่ยน ให้เข้าระบบฉุกเฉิน การประเมินยาร่วมไม่ควรชะลอการดูแล",
  "issues": [],
  "independentApproval": false
 },
 "lab-18": {
  "id": "lab-18",
  "sourceId": "lab",
  "title": "อาการกลับมาก่อนถึงยา levodopa มื้อถัดไป",
  "pages": "43–44",
  "topic": "Parkinson disease",
  "skill": "monitoring",
  "sourceUnit": "Dementia and Parkinson 3",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG71 · Parkinson’s disease",
    "url": "https://www.nice.org.uk/guidance/ng71/chapter/recommendations",
    "locator": "Adjunct treatment for motor fluctuations; non-motor symptoms"
   }
  ],
  "key": "lab-18",
  "prompt": "อาการแข็งเกร็งและเคลื่อนไหวช้ากลับมาเป็นประจำก่อนถึงมื้อ levodopa วิธีประเมินใดเหมาะที่สุด?",
  "options": [
   {
    "text": "ตีความว่าเป็นผลข้างเคียงช่วงระดับยาสูงสุดโดยไม่ดูเวลา",
    "rationale": "อาการก่อนมื้อถัดไปแตกต่างจากรูปแบบช่วงระดับยาสูง"
   },
   {
    "text": "เทียบเวลารับยากับอาการในบันทึก ตรวจการใช้ยา และหารือผู้เชี่ยวชาญเรื่อง motor fluctuation",
    "rationale": "รูปแบบตามมื้อยาช่วยประเมิน wearing-off และใช้เลือกการปรับแผนภายใต้ผู้เชี่ยวชาญ"
   },
   {
    "text": "รวมยาทั้งวันรับครั้งเดียวเพื่อให้จำง่าย",
    "rationale": "อาจทำให้อาการระหว่างวันแปรปรวนมากขึ้น"
   }
  ],
  "correct": 1,
  "clinicalNote": "ต้นฉบับยังมีอาการด้านอารมณ์และพฤติกรรมขณะหลับ ควรซักแยกและประเมินความปลอดภัย",
  "issues": [],
  "independentApproval": false
 },
 "lab-19": {
  "id": "lab-19",
  "sourceId": "lab",
  "title": "ปวดแสบหลังงูสวัดในผู้มีประวัติชัก",
  "pages": "45–47",
  "topic": "Neuropathic pain",
  "skill": "medication_safety",
  "sourceUnit": "Pain and migraine 1",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG173 · Neuropathic pain",
    "url": "https://www.nice.org.uk/guidance/cg173/chapter/recommendations",
    "locator": "Initial treatment; tramadol for acute rescue only"
   },
   {
    "title": "DailyMed · Tramadol",
    "url": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=007bf37f-0e46-426a-ac8c-be63d4b7414c",
    "locator": "Warnings · increased risk of seizures"
   }
  ],
  "key": "lab-19",
  "prompt": "ผู้มีประวัติลมชักมีอาการปวดแสบและไวต่อการสัมผัสหลังงูสวัด เหตุใดจึงควรทวนคำสั่ง tramadol?",
  "options": [
   {
    "text": "อาการปวดลักษณะไฟช็อตบ่งชี้ว่าต้องเพิ่ม NSAID เสมอ",
    "rationale": "ลักษณะปวดเส้นประสาทมีทางเลือกต่างจากการปวดอักเสบทั่วไป"
   },
   {
    "text": "ยากันชักเดิมทำให้ tramadol ไม่มีความเสี่ยงชัก",
    "rationale": "การควบคุมชักด้วยยาประจำไม่ได้ลบความเสี่ยงจาก tramadol"
   },
   {
    "text": "tramadol เพิ่มความเสี่ยงชัก และควรพิจารณาทางเลือกสำหรับ neuropathic pain ตามข้อจำกัดรายบุคคล",
    "rationale": "ฉลากเตือนโอกาสชักสูงขึ้นในผู้มีโรคลมชัก และแนวทางจำกัดบทบาทของ tramadol"
   }
  ],
  "correct": 2,
  "clinicalNote": "ประเมินการทำงานไต ยาร่วม และความเสี่ยงง่วงก่อนเลือกยาทางเลือก",
  "issues": [],
  "independentApproval": false
 },
 "lab-20": {
  "id": "lab-20",
  "sourceId": "lab",
  "title": "NSAIDs ซ้ำซ้อนกับประวัติผื่นแพ้ยา",
  "pages": "47",
  "topic": "Acute musculoskeletal pain",
  "skill": "medication_safety",
  "sourceUnit": "Pain and migraine 2 · ใบสั่งยา",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Etoricoxib SmPC",
    "url": "https://www.medicines.org.uk/emc/product/9963/smpc",
    "locator": "4.2 Posology: once daily and indication-specific limits; 4.3 Hypersensitivity to NSAIDs; 4.5 concomitant nonsteroidal anti-inflammatory drugs"
   }
  ],
  "key": "lab-20",
  "prompt": "ใบสั่งสำหรับปวดกล้ามเนื้อระบุ etoricoxib วันละสองครั้งในขนาดรวมต่อวันที่สูงกว่าขนาดในฉลาก และสั่ง naproxen พร้อมกัน ผู้รับยามีประวัติผื่นจาก ibuprofen เภสัชกรควรทำอย่างไรก่อนจ่าย?",
  "options": [
   {
    "text": "สรุปว่าใช้ยาทุกตัวในกลุ่มได้เพราะเคยมีเพียงผื่น",
    "rationale": "ต้องประเมินช่วงเวลา ชนิด ความรุนแรง และประวัติยาที่เคยทนได้"
   },
   {
    "text": "พักการจ่าย ติดต่อผู้สั่งให้ทวนขนาดและยาที่ซ้ำกัน พร้อมซักลักษณะการแพ้ก่อนเลือกแผนระงับปวดที่เหมาะสม",
    "rationale": "ขนาดรวมต่อวันในใบสั่งเกินช่วงที่ฉลากระบุ และการใช้ etoricoxib ร่วมกับ NSAID อีกตัวเพิ่มความเสี่ยง ต้องทวนคำสั่งและความปลอดภัยก่อนจ่าย"
   },
   {
    "text": "ให้สองตัวพร้อมกันเพราะออกฤทธิ์เลือก COX ต่างกัน",
    "rationale": "ทั้งคู่เป็น NSAIDs และไม่แนะนำให้ใช้ร่วมแบบนี้"
   }
  ],
  "correct": 1,
  "clinicalNote": "ประวัติผื่นต้องซักลักษณะ เวลา ความรุนแรง และ NSAID ที่เคยทนได้ หากเข้าได้กับปฏิกิริยาที่ฉลากระบุเป็นข้อห้าม ต้องเลือกแผนอื่น ไม่สรุปความปลอดภัยจากการเลือกออกฤทธิ์ต่อ COX เพียงอย่างเดียว",
  "issues": [
   "คำสั่ง etoricoxib ในต้นฉบับระบุ 90 มก. วันละสองครั้ง (รวม 180 มก./วัน) และซ้อนกับ naproxen ไม่ใช้ตัวเลขนั้นเป็นขนาดแนะนำ"
  ],
  "independentApproval": false
 },
 "lab-21": {
  "id": "lab-21",
  "sourceId": "lab",
  "title": "การซักประวัติก่อนจ่ายยาปวดศีรษะ",
  "pages": "47",
  "topic": "Headache",
  "skill": "triage",
  "sourceUnit": "Pain and migraine 3 · ร้านยา",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG150 · Headaches",
    "url": "https://www.nice.org.uk/guidance/cg150/chapter/recommendations",
    "locator": "Assessment · symptoms or signs warranting further investigation or referral"
   }
  ],
  "key": "lab-21",
  "prompt": "มีเพียงข้อมูลว่าผู้ใหญ่ขอยาแก้ปวดศีรษะ ควรถามข้อมูลใดเพื่อพิจารณาส่งต่อก่อนเลือกยา?",
  "options": [
   {
    "text": "อาการเกิดฉับพลันถึงจุดรุนแรงที่สุดหรือมีความผิดปกติทางระบบประสาทใหม่หรือไม่",
    "rationale": "เป็นตัวอย่างสัญญาณอันตรายที่ต้องประเมินเพิ่มเติมเร่งด่วน"
   },
   {
    "text": "มีประวัติปวดข้างเดียวร่วมกับคลื่นไส้ในครั้งก่อนหรือไม่",
    "rationale": "ช่วยประเมินลักษณะไมเกรน แต่การเกิดอาการฉับพลันหรืออาการทางประสาทใหม่มีความสำคัญกว่าต่อการส่งต่อเร่งด่วน"
   },
   {
    "text": "คนในครอบครัวเคยเป็นไมเกรนหรือไม่",
    "rationale": "ประวัติครอบครัวช่วยประกอบการวินิจฉัย แต่ไม่เพียงพอต่อการคัดแยกเหตุฉุกเฉิน"
   }
  ],
  "correct": 0,
  "clinicalNote": "ยังไม่มีประวัติเพียงพอสำหรับวินิจฉัยไมเกรนหรือระบุยาจ่ายจริง",
  "issues": [
   "ต้นฉบับเป็นสถานีซักประวัติ ไม่มีคำตอบผู้ป่วยจำลองครบถ้วน"
  ],
  "independentApproval": false
 },
 "lab-22": {
  "id": "lab-22",
  "sourceId": "lab",
  "title": "คัดจมูกจากภูมิแพ้แม้รับประทานยาแก้แพ้",
  "pages": "48–50",
  "topic": "Allergic rhinitis",
  "skill": "treatment_selection",
  "sourceUnit": "Allergy/pregnancy/paediatrics 1",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "AAAAI/ACAAI · Rhinitis 2020",
    "url": "https://www.aaaai.org/Aaaai/media/MediaLibrary/PDF%20Documents/Practice%20and%20Parameters/Rhinitis-2020-A-practice-parameter-update.pdf",
    "locator": "Intranasal corticosteroids for persistent allergic rhinitis"
   }
  ],
  "key": "lab-22",
  "prompt": "อาการน้ำมูกดีขึ้นเมื่อรับ loratadine แต่ยังคัดจมูกทุกวันจนกระทบการเรียน หลักการใดเหมาะสม?",
  "options": [
   {
    "text": "ประเมินสิ่งกระตุ้นและพิจารณา corticosteroid พ่นจมูก พร้อมสาธิตวิธีใช้",
    "rationale": "ยาพ่นกลุ่มนี้เป็นทางเลือกหลักสำหรับอาการภูมิแพ้จมูกแบบต่อเนื่อง การใช้ถูกวิธีและสม่ำเสมอมีผลต่อประสิทธิภาพ"
   },
   {
    "text": "ใช้ยาหดหลอดเลือดพ่นจมูกต่อเนื่องทุกวันโดยไม่จำกัดเวลา",
    "rationale": "การใช้ยากลุ่มนี้นานเสี่ยงต่ออาการคัดจมูกสะท้อนกลับ"
   },
   {
    "text": "เพิ่มยาต้านจุลชีพเพราะมีอาการคัดจมูกนาน",
    "rationale": "อาการคัดจมูกต่อเนื่องลำพังไม่ได้ยืนยันการติดเชื้อแบคทีเรีย"
   }
  ],
  "correct": 0,
  "clinicalNote": "ให้ผู้เรียนสาธิตการเตรียมอุปกรณ์และทิศทางหัวพ่นตามผลิตภัณฑ์",
  "issues": [],
  "independentApproval": false
 },
 "lab-23": {
  "id": "lab-23",
  "sourceId": "lab",
  "title": "ความดันสูงหลังครึ่งแรกของการตั้งครรภ์",
  "pages": "50–51",
  "topic": "Hypertension in pregnancy",
  "skill": "risk_assessment",
  "sourceUnit": "Allergy/pregnancy/paediatrics 2",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG133 · Hypertension in pregnancy",
    "url": "https://www.nice.org.uk/guidance/ng133/chapter/recommendations",
    "locator": "Assessment of gestational hypertension; pre-eclampsia definition and risk factors"
   }
  ],
  "key": "lab-23",
  "prompt": "หญิงตั้งครรภ์เกิน 20 สัปดาห์มีความดันสูงขึ้นและเคยมีครรภ์เป็นพิษ ผล dipstick วันนี้ไม่พบโปรตีน แนวทางประเมินใดเหมาะสม?",
  "options": [
   {
    "text": "ยืนยันความดัน ทวนความดันเดิม และประเมินอาการ/อวัยวะและสุขภาพทารกร่วมกับทีมสูติกรรม",
    "rationale": "ต้องแยกความดันสูงเดิม ภาวะความดันสูงขณะตั้งครรภ์ และครรภ์เป็นพิษ ซึ่งอาจเกิดได้แม้ไม่พบ proteinuria เมื่อมีหลักฐานอวัยวะผิดปกติ"
   },
   {
    "text": "วินิจฉัยความดันสูงเรื้อรังทันทีจากการวัดหลัง 20 สัปดาห์",
    "rationale": "ต้องอาศัยข้อมูลก่อนตั้งครรภ์หรือระยะแรกประกอบ"
   },
   {
    "text": "ตัดครรภ์เป็นพิษได้ตลอดการตั้งครรภ์จาก dipstick ลบครั้งเดียว",
    "rationale": "การดำเนินโรคอาจเปลี่ยน และ proteinuria ไม่ใช่เกณฑ์เดียว"
   }
  ],
  "correct": 0,
  "clinicalNote": "ประวัติครรภ์เป็นพิษเพิ่มความเสี่ยง การพิจารณาป้องกันและติดตามยึดแนวทางสูติกรรมในพื้นที่",
  "issues": [],
  "independentApproval": false
 },
 "lab-24": {
  "id": "lab-24",
  "sourceId": "lab",
  "title": "คำนวณอายุหลังประจำเดือนในทารกเกิดก่อนกำหนด",
  "pages": "52",
  "topic": "Neonatal pharmacotherapy",
  "skill": "calculation",
  "sourceUnit": "Allergy/pregnancy/paediatrics 3.1",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "AAP · Age terminology during the perinatal period",
    "url": "https://publications.aap.org/pediatrics/article/114/5/1362/67715/Age-Terminology-During-the-Perinatal-Period",
    "locator": "Age Terminology During the Perinatal Period: postmenstrual age = gestational age at birth + chronological age"
   },
   {
    "title": "NICE NG195 · Neonatal infection",
    "url": "https://www.nice.org.uk/guidance/ng195/chapter/Antibiotics-for-early-onset-neonatal-infection",
    "locator": "Gentamicin dosing and links to therapeutic drug monitoring"
   }
  ],
  "key": "lab-24",
  "prompt": "ทารกเกิดเมื่ออายุครรภ์ 28 สัปดาห์ 5 วัน วันนี้อายุหลังคลอด 2 วัน อายุหลังประจำเดือน (postmenstrual age) เท่ากับเท่าใด?",
  "options": [
   {
    "text": "30 สัปดาห์ 5 วัน",
    "rationale": "อายุหลังคลอดในโจทย์เป็นวัน ไม่ใช่สัปดาห์"
   },
   {
    "text": "29 สัปดาห์ 0 วัน",
    "rationale": "รวมอายุครรภ์ ณ วันเกิดกับอายุหลังคลอด 28 สัปดาห์ 5 วัน + 2 วัน เท่ากับ 29 สัปดาห์พอดี"
   },
   {
    "text": "28 สัปดาห์ 5 วัน",
    "rationale": "เป็นอายุครรภ์ ณ วันเกิด ยังไม่ได้บวกเวลาหลังคลอด"
   }
  ],
  "correct": 1,
  "clinicalNote": "PMA เป็นข้อมูลหนึ่งในการพิจารณาขนาดและช่วงให้ยาใน NICU ยังต้องตรวจน้ำหนัก การทำงานไต ระดับยาและ protocol ที่หน่วยงานใช้อยู่",
  "issues": [
   "ไม่สร้างคำสั่ง gentamicin ฉีดจากคำตอบคำนวณอายุเพียงอย่างเดียว"
  ],
  "independentApproval": false
 },
 "lab-25": {
  "id": "lab-25",
  "sourceId": "lab",
  "title": "น้ำหนักและโรคในเรื่องเล่าขัดแย้งกับใบสั่งยา",
  "pages": "52",
  "topic": "Paediatric prescription verification",
  "skill": "medication_safety",
  "sourceUnit": "Allergy/pregnancy/paediatrics 3.2",
  "status": "needs-review",
  "verification": "needs-review",
  "refs": [
   {
    "title": "CDC · Outpatient pediatric antibiotic prescribing",
    "url": "https://www.cdc.gov/antibiotic-use/hcp/clinical-care/pediatric-outpatient.html",
    "locator": "Acute otitis media and pharyngitis"
   }
  ],
  "key": "lab-25",
  "prompt": "ข้อมูลก่อนใบสั่งระบุเด็กวัยก่อนเรียนมีอาการเจ็บคอ แต่ในใบสั่งเป็นเด็กเล็กที่น้ำหนักและข้อบ่งใช้ต่างกัน จากเอกสารนี้ควรเลือกน้ำหนักใดเพื่อสรุปขนาดยาหรือจำนวนขวด?",
  "options": [
   {
    "text": "น้ำหนักในใบสั่ง",
    "rationale": "ต้องยืนยันผู้ป่วยและการวินิจฉัยจากผู้สั่งก่อนถือว่าเป็นข้อมูลจริง"
   },
   {
    "text": "น้ำหนักในเรื่องเล่า",
    "rationale": "เป็นข้อมูลกรณีหนึ่ง แต่อายุและข้อบ่งใช้ไม่ตรงกับใบสั่ง จึงยืนยันผู้รับยาไม่ได้"
   },
   {
    "text": "ค่าเฉลี่ยของสองน้ำหนัก",
    "rationale": "การเฉลี่ยไม่สามารถระบุตัวผู้รับยาหรือขนาดที่เหมาะกับการวินิจฉัยได้"
   }
  ],
  "correct": null,
  "clinicalNote": "ระงับการคำนวณ ติดต่อผู้สั่งเพื่อยืนยันผู้ป่วย น้ำหนัก การวินิจฉัย ผลตรวจที่เกี่ยวข้อง ผลิตภัณฑ์ และความแรง แล้วจึงตรวจขนาดยา",
  "issues": [
   "เรื่องเล่า 4 ปี/16 กก. สงสัย GAS pharyngotonsillitis แต่ใบสั่ง 1 ปี/10 กก. ระบุ acute otitis media ต้องแยกชุดข้อมูลก่อนตั้งเฉลย"
  ],
  "independentApproval": false
 },
 "lab-26": {
  "id": "lab-26",
  "sourceId": "lab",
  "title": "สับสนเฉียบพลันซ้อนภาวะสมองเสื่อม",
  "pages": "54–55",
  "topic": "Delirium",
  "skill": "patient_assessment",
  "sourceUnit": "Formal case 1",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG103 · Delirium",
    "url": "https://www.nice.org.uk/guidance/cg103/chapter/recommendations",
    "locator": "Assessment, diagnosis and treatment of underlying causes; medicines review"
   }
  ],
  "key": "lab-26",
  "prompt": "ผู้สูงอายุที่เคยมีปัญหาความจำเริ่มสับสนมากขึ้นชัดเจนภายในไม่กี่วัน ควรประเมินอย่างไร?",
  "options": [
   {
    "text": "ประเมิน delirium และค้นหาสาเหตุแก้ไขได้ รวมถึงทบทวนยาที่มีฤทธิ์ anticholinergic",
    "rationale": "การเปลี่ยนแปลงเฉียบพลันจากสมรรถนะเดิมสนับสนุนการประเมิน delirium และค้นหาปัจจัยหลายด้าน"
   },
   {
    "text": "สรุปว่าเป็นการเสื่อมตามวัยโดยไม่ตรวจหาสาเหตุ",
    "rationale": "อาการเปลี่ยนอย่างรวดเร็วต่างจากการเสื่อมแบบค่อยเป็นค่อยไป"
   },
   {
    "text": "เลือกยากดประสาทเป็นลำดับแรกโดยไม่ประเมินสิ่งกระตุ้น",
    "rationale": "แนวทางเริ่มจากการประเมินและแก้ปัจจัยกระตุ้น/ดูแลสิ่งแวดล้อม"
   }
  ],
  "correct": 0,
  "clinicalNote": "ทบทวน trihexyphenidyl ตามข้อบ่งใช้และภาระยา โดยไม่สรุปว่าเป็นสาเหตุเพียงตัวเดียว",
  "issues": [],
  "independentApproval": false
 },
 "lab-27": {
  "id": "lab-27",
  "sourceId": "lab",
  "title": "ประเมินโรคร่วมในผู้ขอลดน้ำหนัก",
  "pages": "55–56",
  "topic": "Obesity",
  "skill": "risk_assessment",
  "sourceUnit": "Formal case 2",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG246 · Overweight and obesity management",
    "url": "https://www.nice.org.uk/guidance/ng246/chapter/Identifying-and-assessing-overweight-obesity-and-central-adiposity",
    "locator": "Adult BMI and waist-to-height ratio; assessment of comorbidities"
   }
  ],
  "key": "lab-27",
  "prompt": "ผู้ใหญ่ที่มีไขมันสะสมบริเวณเอว เบาหวาน และความดันสูงต้องการลดน้ำหนัก การประเมินเบื้องต้นควรเน้นอะไร?",
  "options": [
   {
    "text": "เลื่อนการดูแลเบาหวานจนกว่าน้ำหนักจะถึงเป้า",
    "rationale": "ควรประเมินและจัดการโรคร่วมไปพร้อมกัน"
   },
   {
    "text": "ใช้ตัวเลขน้ำหนักเพียงค่าเดียวตัดสินยาลดน้ำหนัก",
    "rationale": "ต้องใช้ส่วนสูง การกระจายไขมัน โรคร่วม และบริบทประกอบ"
   },
   {
    "text": "ประเมิน BMI และไขมันส่วนกลางพร้อมโรคร่วม พฤติกรรม และเป้าหมายที่เจ้าตัวให้ความสำคัญ",
    "rationale": "ความเสี่ยงและแผนดูแลขึ้นกับทั้งสัดส่วนร่างกายและภาวะสุขภาพ"
   }
  ],
  "correct": 2,
  "clinicalNote": "เลือกเกณฑ์คัดกรองที่เหมาะกับประชากรและหลีกเลี่ยงการตีตรา",
  "issues": [],
  "independentApproval": false
 },
 "lab-28": {
  "id": "lab-28",
  "sourceId": "lab",
  "title": "ชีพจรช้าร่วมกับไตทำงานลดลงในผู้รับ digoxin",
  "pages": "56–57",
  "topic": "Geriatric pharmacotherapy",
  "skill": "medication_safety",
  "sourceUnit": "Formal case 3",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "DailyMed · Digoxin",
    "url": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=dba3b3f7-3ff2-4996-8653-b0e54a398bf9",
    "locator": "5 · toxicity and bradycardia; monitoring; renal impairment"
   },
   {
    "title": "American Heart Association — Adult Bradycardia With a Pulse Algorithm (2025)",
    "url": "https://professional.heart.org/en/-/media/CPR-Files/CPR-Guidelines-Files/2025-Algorithms/Algorithm-ACLS-Bradycardia-250514.pdf",
    "locator": "Cardiopulmonary compromise; hypotension, acutely altered mental status, and ECG"
   }
  ],
  "key": "lab-28",
  "prompt": "ผู้สูงอายุมีชีพจรช้า สับสน และไตทำงานแย่ลงขณะรับ digoxin ร่วมกับยาที่มีผลต่อชีพจร การประเมินใดสำคัญที่สุด?",
  "options": [
   {
    "text": "สรุปว่าไม่มีพิษจากค่า digoxin ค่าเดียว",
    "rationale": "อาการและภาวะไตหรือเกลือแร่เปลี่ยนความเสี่ยงได้"
   },
   {
    "text": "ประเมินความเร่งด่วน ECG เกลือแร่ ยาร่วม และเวลาที่เจาะระดับ digoxin",
    "rationale": "การทำงานไตลดลงเพิ่มความเสี่ยงสะสม ต้องตีความความเข้มข้นร่วมกับผู้ป่วยและช่วงเวลาเจาะ"
   },
   {
    "text": "สรุปว่าอาการมาจากโรคพื้นเดิมโดยไม่ทวนยาที่เพิ่งเพิ่ม",
    "rationale": "การทวนยาทั้งหมดช่วยค้นหาปัจจัยที่เปลี่ยนการทำงานไตและชีพจร"
   }
  ],
  "correct": 1,
  "clinicalNote": "ชีพจรช้าร่วมกับความสับสนที่เกิดใหม่อาจบ่งถึงการไหลเวียนไม่พอ ต้องประเมินฉุกเฉินทันทีหากมีอาการขณะพบ ไม่รอระดับยาเพื่อเริ่มดูแล ตรวจ ECG เกลือแร่ การทำงานไต เวลารับยา และยาร่วม",
  "issues": [],
  "independentApproval": false
 },
 "lab-29": {
  "id": "lab-29",
  "sourceId": "lab",
  "title": "คัดกรองก่อนเริ่มยาคุมชนิดฮอร์โมนรวม",
  "pages": "59",
  "topic": "Combined hormonal contraception",
  "skill": "risk_assessment",
  "sourceUnit": "OC/HRT/Eye 1",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "CDC U.S. SPR · Combined hormonal contraceptives",
    "url": "https://www.cdc.gov/contraception/hcp/usspr/combined-hormonal-contraceptives.html",
    "locator": "Blood pressure; late or missed active pills and emergency contraception"
   }
  ],
  "key": "lab-29",
  "prompt": "ผู้ขอยาเม็ดคุมกำเนิดและหวังผลต่อสิว การประเมินใดควรทำก่อนเปรียบเทียบยี่ห้อ?",
  "options": [
   {
    "text": "ตรวจภายในเป็นข้อบังคับในผู้ใช้ทุกราย",
    "rationale": "โดยทั่วไปไม่ต้องตรวจภายในก่อนเริ่ม CHC จากข้อบ่งใช้คุมกำเนิดเพียงอย่างเดียว"
   },
   {
    "text": "เลือกจากฤทธิ์ต้านฮอร์โมนเพศชายอย่างเดียว",
    "rationale": "การคาดหวังผลต่อสิวไม่ทดแทนการคัดกรองข้อห้าม"
   },
   {
    "text": "ตรวจความดัน ประเมินโอกาสตั้งครรภ์ ประวัติลิ่มเลือดและปัจจัยเสี่ยงของฮอร์โมนรวม",
    "rationale": "ความดันและเกณฑ์ความเหมาะสมมีผลต่อความปลอดภัยและการเริ่มใช้"
   }
  ],
  "correct": 2,
  "clinicalNote": "ซักประวัติผลข้างเคียงที่กังวลและแนะนำเรื่องการป้องกันโรคติดต่อทางเพศสัมพันธ์",
  "issues": [],
  "independentApproval": false
 },
 "lab-30": {
  "id": "lab-30",
  "sourceId": "lab",
  "title": "ประวัติ DVT กับการขอฮอร์โมนวัยหมดประจำเดือน",
  "pages": "59–60",
  "topic": "Menopausal symptoms",
  "skill": "risk_assessment",
  "sourceUnit": "OC/HRT/Eye 2",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG23 · Menopause",
    "url": "https://www.nice.org.uk/guidance/ng23/chapter/recommendations",
    "locator": "Venous thromboembolism; referral to menopause specialist if contraindications or uncertainty"
   }
  ],
  "key": "lab-30",
  "prompt": "หญิงวัยหมดประจำเดือนมีอาการร้อนวูบวาบ เคยเกิด DVT และยังมีมดลูก ขั้นตอนใดเหมาะก่อนเริ่ม systemic hormone therapy?",
  "options": [
   {
    "text": "สรุปว่าฮอร์โมนทุกทางให้ความเสี่ยงเท่ากันแน่นอน",
    "rationale": "วิธีให้และปัจจัยผู้ป่วยส่งผลต่อการประเมินความเสี่ยง"
   },
   {
    "text": "เริ่ม estrogen ทางปากทันทีเพราะ DVT เป็นมานาน",
    "rationale": "ระยะเวลาที่ผ่านไปไม่ได้ลบความเสี่ยงจากประวัติ VTE"
   },
   {
    "text": "ประเมินประวัติลิ่มเลือดและทางเลือกที่ไม่ใช้ฮอร์โมน ร่วมวางแผนกับผู้เชี่ยวชาญ",
    "rationale": "ประวัติ DVT เปลี่ยนการประเมินความเสี่ยงและทางเลือก การมีมดลูกมีผลต่อแผนปกป้องเยื่อบุหากผู้เชี่ยวชาญพิจารณาฮอร์โมน"
   }
  ],
  "correct": 2,
  "clinicalNote": "ประวัติ VTE ต้องแยกข้อห้ามตามฉลากและแนวทางที่ใช้งาน ไม่ถือว่าเปลี่ยนเป็นยาผ่านผิวหนังแล้วปลอดภัยอัตโนมัติ",
  "issues": [],
  "independentApproval": false
 },
 "lab-31": {
  "id": "lab-31",
  "sourceId": "lab",
  "title": "ข้อมูลจำเป็นก่อนตัดสินคุมกำเนิดฉุกเฉิน",
  "pages": "60",
  "topic": "Missed combined pills",
  "skill": "history_taking",
  "sourceUnit": "OC/HRT/Eye 3",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "CDC U.S. SPR · Combined hormonal contraceptives",
    "url": "https://www.cdc.gov/contraception/hcp/usspr/combined-hormonal-contraceptives.html",
    "locator": "Blood pressure; late or missed active pills and emergency contraception"
   }
  ],
  "key": "lab-31",
  "prompt": "ผู้ใช้ยาคุมแบบแผงกังวลว่ากินผิดและอยากทราบว่าจำเป็นต้องใช้ยาคุมฉุกเฉินหรือไม่ ข้อมูลใดช่วยตัดสินมากที่สุด?",
  "options": [
   {
    "text": "สีและราคาของแผงปัจจุบันอย่างเดียว",
    "rationale": "ต้องทราบว่าเป็นเม็ดฮอร์โมนหรือเม็ดหลอกและรูปแบบการใช้จริง"
   },
   {
    "text": "จำนวนเม็ดทั้งหมดในกล่องฉุกเฉินเพียงอย่างเดียว",
    "rationale": "รูปแบบผลิตภัณฑ์ไม่บอกว่าการคุมกำเนิดเดิมขาดช่วงเพียงใด"
   },
   {
    "text": "ชนิดเม็ดที่พลาด จำนวนเม็ดฮอร์โมนที่พลาด ตำแหน่งในแผง และเวลาเพศสัมพันธ์ที่ไม่ได้ป้องกัน",
    "rationale": "ความเสี่ยงต่างกันตามระยะปลอดฮอร์โมนและเวลาที่อสุจิอาจยังมีชีวิตอยู่"
   }
  ],
  "correct": 2,
  "clinicalNote": "แผนสำหรับยาคุมฮอร์โมนรวมต่างจากยาเม็ดโปรเจสตินล้วน ต้องยืนยันชนิดก่อน",
  "issues": [
   "ต้นฉบับเป็นสถานีซักประวัติ ไม่มีจำนวนและตำแหน่งเม็ดที่ลืมหรือเวลาร่วมเพศ จึงไม่สรุปว่าต้องใช้ยาฉุกเฉินจริง"
  ],
  "independentApproval": false
 },
 "lab-32": {
  "id": "lab-32",
  "sourceId": "lab",
  "title": "คัดกรองตาแดงที่ควรส่งต่อ",
  "pages": "60",
  "topic": "Red eye",
  "skill": "triage",
  "sourceUnit": "OC/HRT/Eye 4",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Red eye",
    "url": "https://www.nhs.uk/symptoms/red-eye/",
    "locator": "Urgent advice and immediate assessment for red flags"
   }
  ],
  "key": "lab-32",
  "prompt": "ผู้ใหญ่ขอซื้อยาหยอดตาแก้ตาแดง โดยยังไม่มีข้อมูลอื่น อาการใดที่ควรถามเพราะบ่งชี้ความจำเป็นเร่งด่วน?",
  "options": [
   {
    "text": "มีอาการคันเด่นและน้ำตาไหลทั้งสองข้างเมื่อสัมผัสฝุ่นหรือไม่",
    "rationale": "ช่วยชี้ไปทางภูมิแพ้ แต่ประเด็นสำคัญต่อการส่งต่อเร่งด่วนคือปวดตามาก แพ้แสง หรือการมองเห็นเปลี่ยน"
   },
   {
    "text": "มีขี้ตาตอนตื่นเพียงเล็กน้อยโดยการมองเห็นยังปกติหรือไม่",
    "rationale": "ลักษณะขี้ตาช่วยประเมินสาเหตุ แต่ข้อมูลนี้ลำพังไม่บ่งชี้ภาวะฉุกเฉินเท่ากลุ่มอาการเตือน"
   },
   {
    "text": "ปวดตามาก แพ้แสงผิดปกติ หรือมองเห็นเปลี่ยนไป",
    "rationale": "ลักษณะเหล่านี้สัมพันธ์กับภาวะตาที่ต้องประเมินโดยผู้เชี่ยวชาญอย่างเร่งด่วน"
   }
  ],
  "correct": 2,
  "clinicalNote": "ต้นฉบับเป็นคำขอซื้อยา ไม่ควรอนุมานว่าเป็นเยื่อบุตาอักเสบติดเชื้อหรือจ่าย steroid เอง",
  "issues": [],
  "independentApproval": false
 },
 "lab-33": {
  "id": "lab-33",
  "sourceId": "lab",
  "title": "วางแผนประเมินอวัยวะใน SLE ที่เพิ่งวินิจฉัย",
  "pages": "62–63",
  "topic": "Systemic lupus erythematosus",
  "skill": "disease_assessment",
  "sourceUnit": "SLE/urology 1",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "EULAR recommendations for management of SLE",
    "url": "https://pubmed.ncbi.nlm.nih.gov/37827694/",
    "locator": "2023 update · hydroxychloroquine subject to contraindications and risk"
   }
  ],
  "key": "lab-33",
  "prompt": "ผู้ได้รับการวินิจฉัย SLE ใหม่จากอาการ ข้ออักเสบ และภูมิคุ้มกันวิทยา ควรใช้แนวคิดใดกำหนดแผนรักษา?",
  "options": [
   {
    "text": "ตัดความจำเป็นในการติดตามไตเพราะผลปัสสาวะแรกปกติ",
    "rationale": "การประเมินอวัยวะต้องติดตามต่อเนื่องตามการดำเนินโรค"
   },
   {
    "text": "ประเมินอวัยวะที่เกี่ยวข้องและความรุนแรง พิจารณา hydroxychloroquine หากไม่มีข้อห้าม และติดตามความปลอดภัย",
    "rationale": "แนวทาง EULAR แนะนำ hydroxychloroquine เป็นยาพื้นฐานในผู้เหมาะสมและเลือกยาร่วมตามอวัยวะและโรคกำเริบ"
   },
   {
    "text": "กำหนดการรักษาจากค่า ANA เพียงอย่างเดียว",
    "rationale": "ต้องประเมินอาการและอวัยวะ ไม่ใช้ค่า ANA แทนความรุนแรง"
   }
  ],
  "correct": 1,
  "clinicalNote": "ตรวจข้อห้ามและความเสี่ยงของจอตาก่อนวางแผนยาและนัดติดตามตามมาตรฐาน",
  "issues": [],
  "independentApproval": false
 },
 "lab-34": {
  "id": "lab-34",
  "sourceId": "lab",
  "title": "หน้ามืดหลังปรับยารักษา BPH",
  "pages": "64–65",
  "topic": "Benign prostatic hyperplasia / ED",
  "skill": "drug_interaction",
  "sourceUnit": "SLE/urology 2",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "DailyMed · Doxazosin",
    "url": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=30a6bb83-f91b-4c4f-a849-4f2be3735a0e",
    "locator": "Postural hypotension; interactions with PDE-5 inhibitors"
   }
  ],
  "key": "lab-34",
  "prompt": "ผู้รับ doxazosin มีอาการเวียนศีรษะเมื่อลุกหลังปรับขนาดยา และรายงานใช้ sildenafil เป็นครั้งคราว ควรประเมินอะไร?",
  "options": [
   {
    "text": "วัดความดันท่านอนหรือท่านั่งเทียบยืน ตรวจเวลารับยาและยาลดความดันอื่น",
    "rationale": "doxazosin อาจทำให้ความดันตกเมื่อเปลี่ยนท่า และ PDE-5 inhibitor อาจเสริมฤทธิ์ลดความดันเมื่อช่วงเวลาใช้สัมพันธ์กัน"
   },
   {
    "text": "วัดความดันขณะนั่งครั้งเดียวเพื่อยืนยันว่าไม่มีปัญหา",
    "rationale": "การวัดนั่งปกติไม่ตัดความดันตกเมื่อยืน"
   },
   {
    "text": "สรุปว่า sildenafil เป็นสาเหตุแน่นอนเพียงเพราะอยู่ในรายการยา",
    "rationale": "ต้องดูเวลารับยาจริงสัมพันธ์กับอาการและพิจารณาปัจจัยอื่น"
   }
  ],
  "correct": 0,
  "clinicalNote": "ทวนยาแก้หวัดที่ซื้อเองและอาการทางปัสสาวะโดยตรวจส่วนประกอบจริงของผลิตภัณฑ์",
  "issues": [
   "ต้นฉบับรายงาน sildenafil ครั้งหลังสุดห่างอาการหลายวัน จึงไม่สรุปว่าการใช้ร่วมเป็นสาเหตุเฉียบพลันแน่นอน"
  ],
  "independentApproval": false
 },
 "cases-case-aws-01": {
  "id": "cases-case-aws-01",
  "sourceId": "cases",
  "title": "คัดกรองความเสี่ยงก่อนเลือกระดับการดูแล",
  "pages": "2, 5–8, 14–16",
  "topic": "ภาวะถอนสุราและความปลอดภัยในการใช้ยา",
  "skill": "patient_assessment",
  "sourceUnit": "เคสต้นฉบับ 1 · เวชระเบียนชุดเดียว",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "กรมสุขภาพจิต · แนวทางการดูแลผู้ป่วยจิตเวชและสารเสพติดฉุกเฉิน (Acute Care) ฉบับปรับปรุง 2568",
    "url": "https://mhso.dmh.go.th/assets/pdf/guidebook/general/52.pdf",
    "locator": "บทการประเมินอาการถอนสุรา หน้าเนื้อหา 30 และหน้าต่อเนื่อง"
   },
   {
    "title": "The ASAM Clinical Practice Guideline on Alcohol Withdrawal Management",
    "url": "https://www.asam.org/quality-care/clinical-guidelines/alcohol-withdrawal-management-guideline",
    "locator": "Recommendations I.9, II.4–II.7"
   },
   {
    "title": "UK Department of Health and Social Care · Clinical guidelines for alcohol treatment, chapter 16",
    "url": "https://www.gov.uk/guidance/clinical-guidelines-for-alcohol-treatment/16-alcohol-care-in-acute-hospitals",
    "locator": "16.9.1 Risk of complicated withdrawal"
   }
  ],
  "key": "cases-case-aws-01",
  "prompt": "ผู้ใหญ่ที่ดื่มสุราเป็นประจำหยุดดื่มแล้วมือสั่น เหงื่อออกมาก และสับสน ญาติเล่าว่าเคยชักระหว่างถอนสุราครั้งก่อน ข้อเสนอใดเหมาะที่สุดในการส่งต่อข้อมูลให้ทีมรักษา?",
  "options": [
   {
    "text": "เฝ้าระวังจนเกิดประสาทหลอนจึงขอประเมินในโรงพยาบาล",
    "rationale": "ประสาทหลอนไม่ใช่เงื่อนไขบังคับสำหรับการส่งประเมินอาการถอนที่เสี่ยงสูง"
   },
   {
    "text": "ใช้ผลตรวจเลือดปกติเพียงรายการเดียวเป็นเกณฑ์กลับบ้าน",
    "rationale": "ผลตรวจรายการเดียวบอกความเสี่ยงถอนรุนแรงหรือชักไม่ได้"
   },
   {
    "text": "ส่งประเมินเร่งด่วนในสถานพยาบาลที่ติดตามอาการและดูแลภาวะแทรกซ้อนได้ พร้อมหาสาเหตุร่วมของความสับสน",
    "rationale": "ประวัติชักจากการถอนและอาการปัจจุบันสนับสนุนการเฝ้าระวังใกล้ชิด ความสับสนยังต้องประเมินสาเหตุอื่นร่วมด้วย"
   },
   {
    "text": "ให้เฝ้าดูที่บ้านเพราะยังไม่มีอาการชักในครั้งนี้",
    "rationale": "การไม่มีอาการชักในขณะตรวจไม่ได้ลบความเสี่ยงจากประวัติและอาการปัจจุบัน"
   }
  ],
  "correct": 2,
  "clinicalNote": "ต้นฉบับบันทึกภาวะถอนสุรา ประวัติชักครั้งก่อนช่วยประเมินความเสี่ยง แต่ไม่มีหลักฐานว่าครั้งนี้ชักด้วย",
  "issues": [
   "อย่ากำหนดว่าเป็น delirium tremens จากคำว่าสับสนหรือจากเลขคะแนนเพียงค่าเดียว"
  ],
  "independentApproval": false
 },
 "cases-case-aws-02": {
  "id": "cases-case-aws-02",
  "sourceId": "cases",
  "title": "แยกสัญญาณทางระบบประสาทออกจากอาการถอน",
  "pages": "6–8, 10, 13–16",
  "topic": "ภาวะถอนสุราและความปลอดภัยในการใช้ยา",
  "skill": "clinical_reasoning",
  "sourceUnit": "เคสต้นฉบับ 1 · เวชระเบียนชุดเดียว",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "โรงพยาบาลสวนปรุง กรมสุขภาพจิต · แนวทางการบำบัดรักษาผู้มีปัญหาสุขภาพจิตจากแอลกอฮอล์ในสถานการณ์การระบาดของโรคติดเชื้อไวรัสโคโรนา 2019",
    "url": "https://www.suanprung.go.th/suanprung2021/pdf/al31032565.pdf",
    "locator": "ข้อ 5.2.5 เฝ้าระวังภาวะ Wernicke-Korsakoff หน้าเนื้อหา 39"
   },
   {
    "title": "UK Department of Health and Social Care · Clinical guidelines for alcohol treatment, chapter 16",
    "url": "https://www.gov.uk/guidance/clinical-guidelines-for-alcohol-treatment/16-alcohol-care-in-acute-hospitals",
    "locator": "16.9.4 Wernicke’s encephalopathy"
   }
  ],
  "key": "cases-case-aws-02",
  "prompt": "ระหว่างประเมินผู้ใหญ่ที่ดื่มสุราเป็นประจำและกินอาหารได้น้อย ทีมพบว่าสับสน เดินเซ และตากระตุก ควรเสนอให้ทีมประเมินภาวะใดควบคู่กับการดูแลอาการถอน?",
  "options": [
   {
    "text": "โรควิตกกังวลเป็นสาเหตุเดียว",
    "rationale": "ความวิตกกังวลอธิบายอาการทางระบบประสาทหลายระบบได้ไม่เพียงพอ"
   },
   {
    "text": "Wernicke encephalopathy จากการขาดไทอะมีน",
    "rationale": "ความผิดปกติของการรู้ตัว การทรงตัว และการเคลื่อนไหวของตาร่วมกับความเสี่ยงทางโภชนาการเป็นสัญญาณเตือนสำคัญ"
   },
   {
    "text": "สรุปว่าเกิดจากยาโดยไม่ทบทวนว่าอาการเริ่มก่อนหรือหลังใช้ยา",
    "rationale": "การเปรียบเทียบลำดับอาการกับการใช้ยาช่วยแยกสาเหตุและลดการมองข้ามโรคร่วม"
   },
   {
    "text": "ภาวะนอนไม่หลับตามลำพัง",
    "rationale": "การอดนอนไม่ควรใช้ยุติการค้นหาสาเหตุที่รักษาได้อย่างเร่งด่วน"
   }
  ],
  "correct": 1,
  "clinicalNote": "คำตอบนี้เป็นภาวะที่ควรสงสัยและประเมินเร่งด่วน ตามกรอบการสอนที่แต่งใหม่ ต้นฉบับระบุ impression เป็นภาวะถอนสุรา",
  "issues": [
   "ไม่มีผลสรุปยืนยัน Wernicke encephalopathy จึงไม่ลงรหัสเป็นการวินิจฉัยยืนยันของต้นฉบับ",
   "ข้อมูลการกินและความผิดปกติทางระบบประสาทต้องพิจารณาร่วมกัน ไม่จำเป็นต้องรอให้พบอาการคลาสสิกครบทุกข้อ"
  ],
  "independentApproval": false
 },
 "cases-case-aws-03": {
  "id": "cases-case-aws-03",
  "sourceId": "cases",
  "title": "ทบทวนข้อบ่งใช้ของไทอะมีน",
  "pages": "3–4, 6, 8, 10",
  "topic": "ภาวะถอนสุราและความปลอดภัยในการใช้ยา",
  "skill": "drug_selection",
  "sourceUnit": "เคสต้นฉบับ 1 · เวชระเบียนชุดเดียว",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "โรงพยาบาลสวนปรุง กรมสุขภาพจิต · แนวทางการบำบัดรักษาผู้มีปัญหาสุขภาพจิตจากแอลกอฮอล์ในสถานการณ์การระบาดของโรคติดเชื้อไวรัสโคโรนา 2019",
    "url": "https://www.suanprung.go.th/suanprung2021/pdf/al31032565.pdf",
    "locator": "ข้อ 5.2.5 เฝ้าระวังภาวะ Wernicke-Korsakoff หน้าเนื้อหา 39"
   },
   {
    "title": "UK Department of Health and Social Care · Clinical guidelines for alcohol treatment, chapter 16",
    "url": "https://www.gov.uk/guidance/clinical-guidelines-for-alcohol-treatment/16-alcohol-care-in-acute-hospitals",
    "locator": "16.9.4 · Preventing and treating Wernicke’s encephalopathy; treatment for suspected or established disease"
   }
  ],
  "key": "cases-case-aws-03",
  "prompt": "ทีมกำลังทบทวนแผนให้ไทอะมีนสำหรับผู้ป่วยที่เข้าโรงพยาบาลและสงสัย Wernicke encephalopathy เภสัชกรควรถามเรื่องใดก่อนประเมินความเหมาะสมของแผน?",
  "options": [
   {
    "text": "สามารถใช้ชุดคำสั่งป้องกันเดิมโดยไม่ประเมินอาการทางระบบประสาทได้หรือไม่",
    "rationale": "ความเสี่ยงต่อการขาดวิตามินและภาวะที่มีอาการเข้าได้กับโรคเป็นคนละสถานการณ์"
   },
   {
    "text": "ควรรอผลตรวจระดับวิตามินก่อนเสมอหรือไม่",
    "rationale": "เมื่อสงสัยภาวะนี้ควรรีบประเมินและจัดการ การรอผลตรวจเพื่อเริ่มทุกกรณีอาจทำให้ล่าช้า"
   },
   {
    "text": "แผนนี้มุ่งป้องกันหรือรักษาภาวะที่สงสัย และวิถีให้ยา ขนาด ระยะเวลาและการติดตามตรงกับแนวทางของหน่วยงานหรือไม่",
    "rationale": "แนวทางแยกการป้องกันออกจากการรักษาภาวะสงสัย การรักษาที่แนะนำในโรงพยาบาลใช้ไทอะมีนทางฉีดพร้อมติดตามการตอบสนอง"
   },
   {
    "text": "มีวิตามินบีรวมชนิดรับประทานที่ราคาต่ำกว่าหรือไม่",
    "rationale": "ประเด็นเร่งด่วนคือความเหมาะสมของการรักษาภาวะต้องสงสัยและวิถีให้ยา"
   }
  ],
  "correct": 2,
  "clinicalNote": "ใช้ฝึกการทวนข้อบ่งใช้และการสื่อสารกับทีมผู้สั่งยา การเลือกสูตรต้องอาศัยแนวทางที่หน่วยงานรับรองและการประเมินผู้ป่วย",
  "issues": [
   "ต้นฉบับมีคำสั่งไทอะมีน แต่หลักฐานไม่พอให้ตัดสินเจตนาของผู้สั่งหรือระบุสูตรเดียวสำหรับผู้ป่วยจริง",
   "แนวทางสหราชอาณาจักรใช้ประกอบการตรวจแนวคิด ไม่ถือเป็นคำสั่งใช้ยาในประเทศไทย"
  ],
  "independentApproval": false
 },
 "cases-case-aws-04": {
  "id": "cases-case-aws-04",
  "sourceId": "cases",
  "title": "ประเมินอาการที่กลับมากำเริบและความเสี่ยงจากยากดประสาท",
  "pages": "2–5, 10, 13–14",
  "topic": "ภาวะถอนสุราและความปลอดภัยในการใช้ยา",
  "skill": "monitoring",
  "sourceUnit": "เคสต้นฉบับ 1 · เวชระเบียนชุดเดียว",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "MHRA · Benzodiazepines for the management of alcohol withdrawal",
    "url": "https://cpd.mhra.gov.uk/benzodiazepines/CON234573_17/",
    "locator": "Module 4.3 · assessment, dose titration and vital-sign monitoring"
   },
   {
    "title": "The ASAM Clinical Practice Guideline on Alcohol Withdrawal Management",
    "url": "https://www.asam.org/quality-care/clinical-guidelines/alcohol-withdrawal-management-guideline",
    "locator": "Recommendations V.21–V.25; VI.9 · monitoring and withdrawal delirium"
   }
  ],
  "key": "cases-case-aws-04",
  "prompt": "ระหว่างการดูแลภาวะถอนสุรา ผู้ป่วยกระสับกระส่ายมากขึ้นหลังอาการดีขึ้นชั่วคราว มีทั้งยาประจำและยาตามอาการ ข้อมูลชุดใดช่วยทีมตัดสินใจได้ดีที่สุด?",
  "options": [
   {
    "text": "เฉพาะความแรงที่พิมพ์บนฉลากยา",
    "rationale": "ความแรงต่อเม็ดไม่ได้บอกจำนวนที่ได้รับจริง เวลาให้ยา หรือการตอบสนอง"
   },
   {
    "text": "แนวโน้มอาการ การรู้สึกตัว ชีพจร การหายใจ ยาที่ได้รับจริงรวมยาตามอาการ และสาเหตุร่วม",
    "rationale": "ช่วยแยกอาการถอนที่ยังควบคุมไม่ได้จากความง่วงหรืออาการจากสาเหตุอื่น พร้อมทวนประโยชน์และความเสี่ยงก่อนปรับแผน"
   },
   {
    "text": "จำนวนชั่วโมงที่หลับอย่างเดียว",
    "rationale": "การหลับดีขึ้นไม่ได้ยืนยันความปลอดภัยด้านการหายใจหรือการควบคุมอาการถอน"
   },
   {
    "text": "คะแนนความรุนแรงครั้งล่าสุดเพียงค่าเดียว",
    "rationale": "ควรดูแนวโน้ม พิจารณาชนิดเครื่องมือ และประเมินสภาพผู้ป่วยร่วมด้วย"
   }
  ],
  "correct": 1,
  "clinicalNote": "แบบประเมินต้องใช้ร่วมกับอาการและการตรวจ เมื่อสื่อสารกับผู้ป่วยได้จำกัด ทีมต้องเลือกเครื่องมือและระดับการติดตามที่เหมาะสม",
  "issues": [
   "ต้นฉบับใช้ Alcohol Withdrawal Scale (AWS) ห้ามนำตัวเลขไปเทียบค่าตัดของ CIWA-Ar โดยตรง",
   "คำสั่งยาตามอาการและรายการในบันทึกการให้ยามีความหมายต่างกัน"
  ],
  "independentApproval": false
 },
 "cases-case-aws-05": {
  "id": "cases-case-aws-05",
  "sourceId": "cases",
  "title": "ทบทวนประวัติชักและแผนเฝ้าระวัง",
  "pages": "4, 6, 10, 13–14",
  "topic": "ภาวะถอนสุราและความปลอดภัยในการใช้ยา",
  "skill": "medication_safety",
  "sourceUnit": "เคสต้นฉบับ 1 · เวชระเบียนชุดเดียว",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "The ASAM Clinical Practice Guideline on Alcohol Withdrawal Management",
    "url": "https://www.asam.org/quality-care/clinical-guidelines/alcohol-withdrawal-management-guideline",
    "locator": "Recommendations VI.1–VI.6 · alcohol withdrawal seizure"
   },
   {
    "title": "UK Department of Health and Social Care · Clinical guidelines for alcohol treatment, chapter 16",
    "url": "https://www.gov.uk/guidance/clinical-guidelines-for-alcohol-treatment/16-alcohol-care-in-acute-hospitals",
    "locator": "16.9.2 Managing seizures"
   }
  ],
  "key": "cases-case-aws-05",
  "prompt": "ในกรณีฝึกนี้ผู้ป่วยเคยชักจากการถอนสุรา แต่ยังไม่พบการชักครั้งใหม่ ข้อใดสื่อสารเรื่องการใช้ยาและการเตรียมรับเหตุได้ถูกต้องที่สุด?",
  "options": [
   {
    "text": "งดเฝ้าระวังเมื่อไม่มีชักในช่วงประเมินครั้งแรก",
    "rationale": "อาการและความเสี่ยงเปลี่ยนได้ระหว่างระยะถอน จึงต้องติดตามอย่างต่อเนื่อง"
   },
   {
    "text": "ขอเริ่ม phenytoin ระยะยาวในผู้ถอนสุราทุกราย",
    "rationale": "ยานี้ไม่ได้ใช้เป็นมาตรฐานสำหรับอาการชักที่เกิดจากการถอนสุราโดยลำพัง ต้องแยกโรคลมชักหรือสาเหตุร่วม"
   },
   {
    "text": "สื่อสารประวัติชัก เฝ้าระวัง และทวนแผนรับมือชักร่วมกับทีม หากเกิดชักจริงให้ประเมินและรักษาเร่งด่วนตามแนวทาง",
    "rationale": "ประวัติเดิมเพิ่มความเสี่ยง การชักครั้งใหม่ต้องได้รับการดูแลเฉียบพลัน ประเมินสาเหตุ และติดตามการเกิดซ้ำ"
   },
   {
    "text": "บันทึกว่าชักแล้วเมื่อพบคำสั่งยาฉุกเฉิน",
    "rationale": "คำสั่งให้ยาเมื่อมีเหตุแสดงการเตรียมพร้อม ต้องตรวจบันทึกอาการและการให้ยาจริง"
   }
  ],
  "correct": 2,
  "clinicalNote": "เหตุการณ์ชักครั้งใหม่ใช้เป็นคำถามสมมติแบบมีเงื่อนไข ต้นฉบับมีเพียงประวัติชักครั้งก่อนและมีการเฝ้าระวังในครั้งปัจจุบัน",
  "issues": [
   "ห้ามอนุมานจากคำสั่งยาเมื่อจำเป็นว่าเกิดชักหรือมีการให้ยาแล้ว"
  ],
  "independentApproval": false
 },
 "cases-case-aws-06": {
  "id": "cases-case-aws-06",
  "sourceId": "cases",
  "title": "วางแผนส่งต่อเมื่ออาการเฉียบพลันคงที่",
  "pages": "6, 10, 13–16",
  "topic": "ภาวะถอนสุราและความปลอดภัยในการใช้ยา",
  "skill": "counseling",
  "sourceUnit": "เคสต้นฉบับ 1 · เวชระเบียนชุดเดียว",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "The ASAM Clinical Practice Guideline on Alcohol Withdrawal Management",
    "url": "https://www.asam.org/quality-care/clinical-guidelines/alcohol-withdrawal-management-guideline",
    "locator": "About the Guideline · engagement in long-term treatment for alcohol use disorder"
   },
   {
    "title": "UK Department of Health and Social Care · Clinical guidelines for alcohol treatment, chapter 16",
    "url": "https://www.gov.uk/guidance/clinical-guidelines-for-alcohol-treatment/16-alcohol-care-in-acute-hospitals",
    "locator": "16.18.1 and 16.18.3 · discharge planning and referral"
   }
  ],
  "key": "cases-case-aws-06",
  "prompt": "สมมติว่าอาการถอนของผู้ป่วยดีขึ้นและทีมเห็นว่าปลอดภัยที่จะวางแผนจำหน่าย วิธีใดช่วยให้การดูแลปัญหาการดื่มดำเนินต่อหลังออกจากโรงพยาบาล?",
  "options": [
   {
    "text": "ปิดแผนดูแลทันทีเมื่อคะแนนถอนลดลง",
    "rationale": "คะแนนเฉียบพลันที่ดีขึ้นไม่ได้แก้ปัญหาการดื่มระยะยาว"
   },
   {
    "text": "แนะนำให้ซื้อยากดประสาทเก็บไว้ปรับเองเมื่อมีอาการ",
    "rationale": "การปรับยากดประสาทเองเสี่ยงอันตราย และไม่สร้างแผนดูแลปัญหาการดื่มอย่างต่อเนื่อง"
   },
   {
    "text": "กำหนดเป้าหมายให้ผู้ป่วยโดยไม่ถามความต้องการ",
    "rationale": "การวางแผนร่วมกับผู้ป่วยและการตัดสินใจโดยมีข้อมูลช่วยให้ส่งต่อได้เหมาะกับบริบทจริง"
   },
   {
    "text": "ร่วมกำหนดเป้าหมายกับผู้ป่วย ประสานบริการติดตามที่ผู้ป่วยยินยอม และสื่อสารแผนยา อาการเตือน และผู้รับช่วงดูแล",
    "rationale": "การจัดการอาการถอนเป็นส่วนหนึ่งของการดูแลระยะยาว การเชื่อมต่อบริการทำให้ผู้ป่วยทราบว่าจะติดต่อใครและทำอะไรต่อ"
   }
  ],
  "correct": 3,
  "clinicalNote": "เป็นสถานการณ์ต่อยอดสมมติสำหรับฝึกวางแผน ต้นฉบับไม่ได้รายงานว่าจำหน่ายจริงหรือบันทึกผลระยะยาว",
  "issues": [
   "การเห็นช่องวางแผนจำหน่ายในแบบฟอร์มไม่ใช่หลักฐานว่าดำเนินการแล้ว"
  ],
  "independentApproval": false
 },
 "ple-01-01": {
  "id": "ple-01-01",
  "sourceId": "ple",
  "title": "ทวนความดันที่เพิ่งพบสูง",
  "pages": "6–8",
  "topic": "หัวใจและหลอดเลือด",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 1 หัวใจและหลอดเลือด · ข้อ HT 1–10",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Hypertension in adults: diagnosis and management",
    "url": "https://www.nice.org.uk/guidance/ng136/resources/hypertension-in-adults-diagnosis-and-managementpdf-66141722710213#page=7",
    "locator": "NG136 ข้อ 1.2.2–1.2.4 การวัดซ้ำในการตรวจครั้งเดียว การยืนยันด้วย ABPM หรือ HBPM"
   }
  ],
  "key": "ple-01-01",
  "prompt": "ผู้ใหญ่ที่ยังไม่เคยวินิจฉัยความดันโลหิตสูงวัดได้ 152/94 มม.ปรอทครั้งแรกในคลินิก รู้สึกสบาย ไม่มีอาการเฉียบพลัน ควรดำเนินการอย่างไร",
  "options": [
   {
    "text": "ลงวินิจฉัยความดันโลหิตสูงจากตัวเลขครั้งแรก",
    "rationale": "ผู้ไม่มีอาการในช่วงความดันนี้ควรมีค่าที่ยืนยันได้ก่อนวินิจฉัย"
   },
   {
    "text": "ตรวจวิธีวัดและยืนยันค่าจากการวัดซ้ำหรือการวัดนอกคลินิกตามเกณฑ์",
    "rationale": "ค่าครั้งเดียวอาจได้รับผลจากสภาพแวดล้อมหรือเทคนิคการวัด เมื่อวัดซ้ำแล้วยังสูงในช่วงนี้ การวัดนอกคลินิกช่วยยืนยันการวินิจฉัย"
   },
   {
    "text": "ให้ยาลดความดันออกฤทธิ์เร็วเพื่อทำให้ค่าครั้งนี้ปกติ",
    "rationale": "ตัวเลขในสถานการณ์นี้ไม่ใช่ข้อบ่งชี้ให้รีบลดความดันเฉียบพลัน"
   },
   {
    "text": "เลือกค่าต่ำที่สุดที่เคยวัดเองแม้ใช้ผ้าพันแขนผิดขนาด",
    "rationale": "ค่าจากเครื่องหรือผ้าพันแขนที่ไม่เหมาะสมใช้ยืนยันไม่ได้"
   }
  ],
  "correct": 1,
  "clinicalNote": "ค่าครั้งเดียวอาจได้รับผลจากสภาพแวดล้อมหรือเทคนิคการวัด เมื่อวัดซ้ำแล้วยังสูงในช่วงนี้ การวัดนอกคลินิกช่วยยืนยันการวินิจฉัย",
  "issues": [],
  "independentApproval": false
 },
 "ple-01-02": {
  "id": "ple-01-02",
  "sourceId": "ple",
  "title": "ทบทวนยาก่อนเริ่มสแตติน",
  "pages": "8–10",
  "topic": "หัวใจและหลอดเลือด",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 1 หัวใจและหลอดเลือด · ข้อ ไขมัน 1–10",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Recommendations | Cardiovascular disease: risk assessment and reduction, including lipid modification | Guidance | NICE",
    "url": "https://www.nice.org.uk/guidance/ng238/chapter/recommendations",
    "locator": "NG238 หัวข้อ Before starting statins และ Interactions with statins ยาร่วมและอาการกล้ามเนื้อก่อนเริ่มยา"
   }
  ],
  "key": "ple-01-02",
  "prompt": "ผู้มีไขมันสูงนำรายการยาจากสองคลินิกมาให้ก่อนเริ่มสแตติน เภสัชกรควรทำอะไร",
  "options": [
   {
    "text": "ตรวจ CK เพื่อคัดกรองผู้เริ่มยาทุกคนก่อนดูรายการยา",
    "rationale": "แนวทางใช้ลักษณะอาการและประวัติประกอบการตรวจ CK การตรวจครั้งเดียวไม่ช่วยค้นหาปฏิกิริยาระหว่างยา"
   },
   {
    "text": "ใช้เพียงใบยาจากคลินิกที่ตรวจไขมัน",
    "rationale": "ใบยาจากคลินิกเดียวอาจตกหล่นยาที่เพิ่มระดับสแตติน"
   },
   {
    "text": "ตรวจรายการยาทั้งหมดและปัจจัยเสี่ยงต่ออาการไม่พึงประสงค์ก่อนเสนอชนิดหรือขนาดยา",
    "rationale": "การทราบชื่อยาทุกแหล่งและประวัติอาการกล้ามเนื้อช่วยเลือกสแตตินและตรวจหาปัจจัยเสี่ยงที่แก้ไขได้"
   },
   {
    "text": "เลือกสแตตินตามความสะดวกแล้วทวนยาร่วมในการนัดถัดไป",
    "rationale": "ปฏิกิริยาระหว่างยาบางคู่เปลี่ยนตัวเลือกหรือขนาดยาตั้งแต่ก่อนเริ่ม"
   }
  ],
  "correct": 2,
  "clinicalNote": "การทราบชื่อยาทุกแหล่งและประวัติอาการกล้ามเนื้อช่วยเลือกสแตตินและตรวจหาปัจจัยเสี่ยงที่แก้ไขได้",
  "issues": [],
  "independentApproval": false
 },
 "ple-01-03": {
  "id": "ple-01-03",
  "sourceId": "ple",
  "title": "หอบนอนราบไม่ได้",
  "pages": "11–13",
  "topic": "หัวใจและหลอดเลือด",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 1 หัวใจและหลอดเลือด · ข้อ HF 1–10",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Heart failure - NHS",
    "url": "https://www.nhs.uk/conditions/heart-failure/",
    "locator": "NHS Heart failure หัวข้อ Symptoms of heart failure และ When to get medical advice เมื่ออาการเกิดกะทันหันหรือรุนแรง"
   }
  ],
  "key": "ple-01-03",
  "prompt": "ผู้มีประวัติหัวใจล้มเหลวหอบรุนแรงขึ้นกะทันหันขณะพัก นอนราบไม่ได้ ควรจัดลำดับการดูแลอย่างไร",
  "options": [
   {
    "text": "ให้ลองเดินเพื่อทดสอบว่าเหนื่อยไกลแค่ไหน",
    "rationale": "การออกแรงขณะหอบรุนแรงเสี่ยงให้อาการทรุดและไม่เปลี่ยนความเร่งด่วน"
   },
   {
    "text": "นัดปรับขนาดยาขับปัสสาวะในสัปดาห์หน้า",
    "rationale": "อาการขณะพักเกิดอย่างเฉียบพลัน รอนัดตามปกติไม่ได้"
   },
   {
    "text": "ประสานประเมินฉุกเฉินและแจ้งอาการเปลี่ยนแปลงกับทีมรักษา",
    "rationale": "หอบกะทันหันขณะพักและนอนราบไม่ได้อาจเกิดจากหัวใจล้มเหลวกำเริบหรือภาวะอันตรายอื่น ต้องให้ทีมฉุกเฉินประเมิน"
   },
   {
    "text": "รอดูน้ำหนักตอนเช้าก่อนตัดสินใจ",
    "rationale": "การติดตามน้ำหนักช่วยระยะยาวแต่ไม่ควรชะลอการประเมินหอบรุนแรง"
   }
  ],
  "correct": 2,
  "clinicalNote": "หอบกะทันหันขณะพักและนอนราบไม่ได้อาจเกิดจากหัวใจล้มเหลวกำเริบหรือภาวะอันตรายอื่น ต้องให้ทีมฉุกเฉินประเมิน",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-01-04": {
  "id": "ple-01-04",
  "sourceId": "ple",
  "title": "เจ็บแน่นอกที่ร้านยา",
  "pages": "13–15",
  "topic": "หัวใจและหลอดเลือด",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 1 หัวใจและหลอดเลือด · ข้อ CAD 1–10",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Heart attack - NHS",
    "url": "https://www.nhs.uk/conditions/heart-attack/",
    "locator": "NHS Heart attack หัวข้อ Immediate action required และอาการเจ็บแน่นที่ร้าวไปแขน"
   }
  ],
  "key": "ple-01-04",
  "prompt": "ผู้มารับยามีอาการแน่นกลางอก เหงื่อออก และปวดร้าวไปแขน ควรทำอะไรทันที",
  "options": [
   {
    "text": "ทดลองยาลดกรดแล้วสังเกตอาการก่อนติดต่อทีมฉุกเฉิน",
    "rationale": "การตอบสนองต่อยาลดกรดไม่ช่วยตัดภาวะกล้ามเนื้อหัวใจขาดเลือด"
   },
   {
    "text": "ให้ผู้ป่วยขับรถไปตรวจตามลำพัง",
    "rationale": "ระหว่างเดินทางอาการอาจทรุด การใช้ระบบฉุกเฉินช่วยให้เริ่มประเมินและช่วยเหลือได้"
   },
   {
    "text": "รอให้ปวดต่อเนื่องครบหนึ่งชั่วโมงก่อนส่งตัว",
    "rationale": "อาการที่ชวนสงสัยไม่ควรตั้งเวลารอโดยพลการ"
   },
   {
    "text": "เรียกระบบการแพทย์ฉุกเฉินและแจ้งเวลาที่เริ่มมีอาการ",
    "rationale": "อาการเข้าได้กับกลุ่มอาการหลอดเลือดหัวใจเฉียบพลัน การส่งประเมินทันทีทำให้เข้าถึงคลื่นไฟฟ้าหัวใจและการรักษาที่จำเป็นเร็วขึ้น"
   }
  ],
  "correct": 3,
  "clinicalNote": "อาการเข้าได้กับกลุ่มอาการหลอดเลือดหัวใจเฉียบพลัน การส่งประเมินทันทีทำให้เข้าถึงคลื่นไฟฟ้าหัวใจและการรักษาที่จำเป็นเร็วขึ้น",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-01-05": {
  "id": "ple-01-05",
  "sourceId": "ple",
  "title": "ปวดกล้ามเนื้อหลังเริ่มสแตติน",
  "pages": "8–10",
  "topic": "หัวใจและหลอดเลือด",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 1 หัวใจและหลอดเลือด · ข้อ ไขมัน 6–9",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Recommendations | Cardiovascular disease: risk assessment and reduction, including lipid modification | Guidance | NICE",
    "url": "https://www.nice.org.uk/guidance/ng238/chapter/recommendations",
    "locator": "NG238 ข้อ 1.11.3–1.11.6 อาการปวด กดเจ็บ หรือกล้ามเนื้ออ่อนแรงระหว่างใช้สแตตินและการตรวจ CK"
   }
  ],
  "key": "ple-01-05",
  "prompt": "ผู้เพิ่งเริ่มสแตตินพบอาการปวดกล้ามเนื้อที่อธิบายไม่ได้ ไม่ทราบว่าเกี่ยวกับยาหรือไม่ ควรแจ้งข้อมูลใด",
  "options": [
   {
    "text": "ถือว่าเป็นการแพ้สแตตินทุกชนิดตลอดชีวิต",
    "rationale": "อาการปวดกล้ามเนื้อมีหลายสาเหตุ ยังสรุปการแพ้ยาทั้งกลุ่มไม่ได้"
   },
   {
    "text": "ประเมินจากจำนวนเม็ดที่ลืมกินโดยไม่ถามตำแหน่งหรือความรุนแรง",
    "rationale": "อาการอ่อนแรงหรือรุนแรงมีผลต่อความเร่งด่วนและการตรวจเพิ่มเติม"
   },
   {
    "text": "ดูเฉพาะผล LDL ล่าสุดเพื่อหาสาเหตุปวด",
    "rationale": "LDL บอกผลด้านการลดไขมัน แต่ไม่ชี้สาเหตุของอาการกล้ามเนื้อ"
   },
   {
    "text": "ระบุระยะเวลาตั้งแต่เริ่มหรือเพิ่มยา อาการกล้ามเนื้อ และยาร่วมเพื่อให้ทีมประเมิน",
    "rationale": "ความสัมพันธ์กับการเปลี่ยนยาและยาร่วมช่วยประเมินสาเหตุ ผู้มีอาการกล้ามเนื้อที่อธิบายไม่ได้ควรได้รับการประเมินและพิจารณา CK ตามแนวทาง"
   }
  ],
  "correct": 3,
  "clinicalNote": "ความสัมพันธ์กับการเปลี่ยนยาและยาร่วมช่วยประเมินสาเหตุ ผู้มีอาการกล้ามเนื้อที่อธิบายไม่ได้ควรได้รับการประเมินและพิจารณา CK ตามแนวทาง",
  "issues": [],
  "independentApproval": false
 },
 "ple-01-06": {
  "id": "ple-01-06",
  "sourceId": "ple",
  "title": "ทวนยาหลังหัตถการหลอดเลือดหัวใจ",
  "pages": "13–15",
  "topic": "หัวใจและหลอดเลือด",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 1 หัวใจและหลอดเลือด · ข้อ CAD 3–7",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG5 · Medicines optimisation",
    "url": "https://www.nice.org.uk/guidance/ng5/chapter/recommendations",
    "locator": "NG5 ข้อ 1.2 การสื่อสารเมื่อเปลี่ยนสถานพยาบาล และ 1.3 การตรวจสอบความสอดคล้องของรายการยา"
   }
  ],
  "key": "ple-01-06",
  "prompt": "หลังใส่ขดลวดหลอดเลือดหัวใจ ผู้ป่วยมาตามนัดโดยไม่มีอาการเฉียบพลัน ฉลากยาต้านเกล็ดเลือดกับใบสรุปจำหน่ายระบุรายการไม่ตรงกัน เภสัชกรควรทำอะไรก่อน",
  "options": [
   {
    "text": "ประสานตรวจรายการและระยะเวลาที่ทีมโรคหัวใจตั้งใจให้ ก่อนเปลี่ยนหรือหยุดยา",
    "rationale": "ยาต้านเกล็ดเลือดหลังใส่ขดลวดมีทั้งประโยชน์ต่อการป้องกันลิ่มเลือดและความเสี่ยงเลือดออก ต้องตรวจคำสั่งล่าสุดและระยะเวลาของผู้ป่วยรายนั้น"
   },
   {
    "text": "ให้กินทุกรายการจากเอกสารทั้งสองใบรวมกัน",
    "rationale": "การรวมรายการโดยไม่ตรวจอาจทำให้ยาซ้ำหรือเพิ่มความเสี่ยงเลือดออก"
   },
   {
    "text": "เลือกยาตามจำนวนเม็ดที่เหลือในซอง",
    "rationale": "จำนวนยาคงเหลือไม่ใช่หลักฐานยืนยันแผนต้านเกล็ดเลือดปัจจุบัน"
   },
   {
    "text": "หยุดยาที่ปรากฏเพียงในใบกลับบ้านทันที",
    "rationale": "รายการที่ต่างกันอาจสะท้อนการเริ่มยาใหม่ การหยุดเองอาจเพิ่มความเสี่ยงลิ่มเลือด"
   }
  ],
  "correct": 0,
  "clinicalNote": "ยาต้านเกล็ดเลือดหลังใส่ขดลวดมีทั้งประโยชน์ต่อการป้องกันลิ่มเลือดและความเสี่ยงเลือดออก ต้องตรวจคำสั่งล่าสุดและระยะเวลาของผู้ป่วยรายนั้น",
  "issues": [],
  "independentApproval": false
 },
 "ple-02-01": {
  "id": "ple-02-01",
  "sourceId": "ple",
  "title": "จามหลังสัมผัสเกสร",
  "pages": "24–27",
  "topic": "ระบบทางเดินหายใจ",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 2 ระบบทางเดินหายใจ · ข้อ 1–12",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Allergic rhinitis - NHS",
    "url": "https://www.nhs.uk/conditions/allergic-rhinitis/",
    "locator": "NHS Allergic rhinitis หัวข้อ Symptoms, Causes และ How to avoid allergens โดยเฉพาะการสัมผัสเกสร"
   }
  ],
  "key": "ple-02-01",
  "prompt": "ผู้เรียนพบผู้มีน้ำมูกใสและคันจมูกซ้ำเมื่ออยู่ในสวน ควรเก็บข้อมูลอะไรเพื่อวางแผนป้องกัน",
  "options": [
   {
    "text": "ใช้สีของน้ำมูกครั้งเดียวเป็นหลักในการตัดสินสาเหตุ",
    "rationale": "สีของน้ำมูกอย่างเดียวไม่ยืนยันตัวกระตุ้นของอาการเป็นซ้ำ"
   },
   {
    "text": "ขอให้ซื้อยาปฏิชีวนะไว้ใช้ทุกครั้งที่จาม",
    "rationale": "จามและคันจมูกหลังสัมผัสเกสรไม่ใช่ข้อบ่งใช้ยาปฏิชีวนะ"
   },
   {
    "text": "แนะนำหลีกเลี่ยงอาหารหลายกลุ่มก่อนหาประวัติสัมผัส",
    "rationale": "อาการเกิดสัมพันธ์กับการอยู่ในสวน ประวัติสัมผัสทางอากาศจึงตรงประเด็นกว่า"
   },
   {
    "text": "บันทึกช่วงเวลาสัมผัสสิ่งกระตุ้นและผลกระทบต่อกิจวัตรแล้วหารือวิธีลดการสัมผัส",
    "rationale": "ความสัมพันธ์ระหว่างการสัมผัสกับช่วงที่มีอาการช่วยวางแผนหลีกเลี่ยงและประเมินว่ารบกวนการนอนหรือการทำงานเพียงใด"
   }
  ],
  "correct": 3,
  "clinicalNote": "ความสัมพันธ์ระหว่างการสัมผัสกับช่วงที่มีอาการช่วยวางแผนหลีกเลี่ยงและประเมินว่ารบกวนการนอนหรือการทำงานเพียงใด",
  "issues": [],
  "independentApproval": false
 },
 "ple-02-02": {
  "id": "ple-02-02",
  "sourceId": "ple",
  "title": "ทบทวนผลกระทบของ COPD",
  "pages": "27–31",
  "topic": "ระบบทางเดินหายใจ",
  "skill": "สอนใช้ยาและอุปกรณ์",
  "sourceUnit": "บท 2 ระบบทางเดินหายใจ · ข้อ 13–23",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Chronic obstructive pulmonary disease in over 16s: diagnosis and management",
    "url": "https://www.nice.org.uk/guidance/ng115/resources/chronic-obstructive-pulmonary-disease-in-over-16s-diagnosis-and-management-pdf-66141600098245#page=28",
    "locator": "NG115 หมวด 1.2 Smoking cessation และ Delivering inhaled therapy ข้อ 1.2.20 เป็นต้นไป"
   }
  ],
  "key": "ple-02-02",
  "prompt": "ผู้มี COPD มาติดตามตามนัด มีอาการเหนื่อยเวลาออกแรงเพิ่มขึ้นทีละน้อย ใช้เครื่องสูดหลายชนิดและยังสูบบุหรี่ ขณะนี้ไม่หอบขณะพัก เภสัชกรควรเริ่มทบทวนอย่างไร",
  "options": [
   {
    "text": "เปลี่ยนยาทุกเครื่องตามจำนวนครั้งที่เหนื่อยเพียงอย่างเดียว",
    "rationale": "อาการอาจสัมพันธ์กับเทคนิค การสูบบุหรี่ หรือโรคร่วม จึงยังเลือกเปลี่ยนยาไม่ได้"
   },
   {
    "text": "สอบถามว่าจำสีเครื่องได้หรือไม่แทนการดูการสูด",
    "rationale": "สีเครื่องไม่แสดงความสามารถในการเตรียมยาและสูดอย่างถูกวิธี"
   },
   {
    "text": "ขอให้สาธิตการใช้เครื่องสูดแต่ละชนิด พร้อมประเมินอาการและการสูบบุหรี่",
    "rationale": "การสาธิตจริงช่วยค้นหาเทคนิคที่ทำให้ยาเข้าสู่ปอดไม่เพียงพอ ควรประเมินอาการและการสัมผัสควันร่วมเพื่อวางแผนติดตาม"
   },
   {
    "text": "ตรวจเพียงจำนวนยาที่รับครั้งล่าสุด",
    "rationale": "การรับยาสม่ำเสมอไม่ยืนยันว่าผู้ป่วยใช้เครื่องสูดได้ถูกต้อง"
   }
  ],
  "correct": 2,
  "clinicalNote": "การสาธิตจริงช่วยค้นหาเทคนิคที่ทำให้ยาเข้าสู่ปอดไม่เพียงพอ ควรประเมินอาการและการสัมผัสควันร่วมเพื่อวางแผนติดตาม",
  "issues": [],
  "independentApproval": false
 },
 "ple-02-03": {
  "id": "ple-02-03",
  "sourceId": "ple",
  "title": "เครื่องสูดใหม่ใน COPD",
  "pages": "31–32",
  "topic": "ระบบทางเดินหายใจ",
  "skill": "สอนใช้ยาและอุปกรณ์",
  "sourceUnit": "บท 2 ระบบทางเดินหายใจ · ข้อ 24–28",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Chronic obstructive pulmonary disease in over 16s: diagnosis and management",
    "url": "https://www.nice.org.uk/guidance/ng115/resources/chronic-obstructive-pulmonary-disease-in-over-16s-diagnosis-and-management-pdf-66141600098245#page=28",
    "locator": "NG115 หมวด Delivering inhaled therapy ข้อแนะนำให้สอนและให้ผู้ป่วยแสดงวิธีใช้ได้ก่อนสั่งเครื่องสูด"
   }
  ],
  "key": "ple-02-03",
  "prompt": "ผู้ที่เลิกบุหรี่แล้วเพิ่งได้รับเครื่องสูดคนละแบบกับเครื่องเดิม ควรตรวจความเข้าใจอย่างไร",
  "options": [
   {
    "text": "ให้สาธิตกับอุปกรณ์ชนิดใหม่และแก้ไขขั้นตอนที่ยังใช้ผิด",
    "rationale": "อุปกรณ์ต่างชนิดอาจใช้แรงสูดและวิธีเตรียมต่างกัน การดูผู้ป่วยสาธิตช่วยระบุจุดที่ต้องสอนซ้ำ"
   },
   {
    "text": "สาธิตให้ดูโดยไม่ให้ผู้ใช้ลองเอง",
    "rationale": "ผู้สอนไม่ทราบว่าผู้ใช้ทำขั้นตอนสำคัญได้จริงหรือไม่"
   },
   {
    "text": "แนะนำให้ใช้ขั้นตอนเดียวกับเครื่องเดิมทุกประการ",
    "rationale": "วิธีเตรียมและการสูดยาอาจเปลี่ยนไปตามอุปกรณ์"
   },
   {
    "text": "ถามว่าเข้าใจหรือไม่แล้วถือว่าใช้เครื่องได้",
    "rationale": "การตอบว่าเข้าใจไม่แสดงว่าทำตามขั้นตอนของเครื่องใหม่ได้"
   }
  ],
  "correct": 0,
  "clinicalNote": "อุปกรณ์ต่างชนิดอาจใช้แรงสูดและวิธีเตรียมต่างกัน การดูผู้ป่วยสาธิตช่วยระบุจุดที่ต้องสอนซ้ำ",
  "issues": [],
  "independentApproval": false
 },
 "ple-02-04": {
  "id": "ple-02-04",
  "sourceId": "ple",
  "title": "หืดมีอาการกลางคืน",
  "pages": "33–36",
  "topic": "ระบบทางเดินหายใจ",
  "skill": "สอนใช้ยาและอุปกรณ์",
  "sourceUnit": "บท 2 ระบบทางเดินหายใจ · ข้อ 29–42",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Recommendations | Asthma: diagnosis, monitoring and chronic asthma management (BTS, NICE, SIGN) | Guidance | NICE",
    "url": "https://www.nice.org.uk/guidance/ng245/chapter/Recommendations",
    "locator": "NG245 ข้อ 1.6.1 ปัจจัยที่ต้องประเมินก่อนปรับยาหืด และหมวด Self-management รวมแผนเมื่อกำเริบ"
   }
  ],
  "key": "ple-02-04",
  "prompt": "ผู้ใช้ยาควบคุมหืดยังตื่นเพราะไอและต้องใช้ยาบรรเทาบ่อยขึ้น ขณะประเมินพูดได้และหายใจปกติ ควรทวนอะไร",
  "options": [
   {
    "text": "ประเมินการควบคุม ความสม่ำเสมอ เทคนิคสูด และแผนรับมือเมื่ออาการกำเริบ",
    "rationale": "การตื่นกลางคืนและใช้ยาบรรเทาถี่ขึ้นบ่งว่าควบคุมหืดไม่ดี แม้ขณะตรวจไม่มีอาการ ต้องทบทวนการใช้ยาและแผนรับมือพร้อมจัดการติดตาม"
   },
   {
    "text": "สรุปว่าควบคุมโรคได้เพราะขณะตรวจพูดได้เต็มประโยค",
    "rationale": "การประเมินการควบคุมต้องรวมอาการนอกเวลาตรวจและการตื่นกลางคืน"
   },
   {
    "text": "ให้ใช้ยาบรรเทาแทนยาควบคุมทั้งหมดจนถึงนัด",
    "rationale": "การเปลี่ยนบทบาทของยาเองอาจทำให้ขาดการรักษาที่มี corticosteroid ชนิดสูด"
   },
   {
    "text": "เพิ่มยาควบคุมทันทีโดยไม่ทบทวนเทคนิค",
    "rationale": "เทคนิคหรือการใช้ยาไม่สม่ำเสมออาจเป็นสาเหตุที่แก้ได้"
   }
  ],
  "correct": 0,
  "clinicalNote": "การตื่นกลางคืนและใช้ยาบรรเทาถี่ขึ้นบ่งว่าควบคุมหืดไม่ดี แม้ขณะตรวจไม่มีอาการ ต้องทบทวนการใช้ยาและแผนรับมือพร้อมจัดการติดตาม",
  "issues": [],
  "independentApproval": false
 },
 "ple-02-05": {
  "id": "ple-02-05",
  "sourceId": "ple",
  "title": "ยาภูมิแพ้หลายผลิตภัณฑ์",
  "pages": "24–27",
  "topic": "ระบบทางเดินหายใจ",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 2 ระบบทางเดินหายใจ · ข้อ 7–16",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Decongestants",
    "url": "https://www.nhs.uk/medicines/decongestants/",
    "locator": "NHS Decongestants หัวข้อ All-in-one remedies และ Who can take decongestants"
   }
  ],
  "key": "ple-02-05",
  "prompt": "ผู้เรียนพบว่ากล่องยาบรรเทาคัดจมูกสองยี่ห้อมีชื่อการค้าต่างกัน ก่อนให้ใช้คู่กันควรตรวจอะไร",
  "options": [
   {
    "text": "เทียบเฉพาะยี่ห้อ ถ้าคนละชื่อใช้คู่กันได้",
    "rationale": "ต่างยี่ห้ออาจมีตัวยาเดียวกันและทำให้ได้รับยาเกิน"
   },
   {
    "text": "ดูเฉพาะข้อความว่าไม่ทำให้ง่วง",
    "rationale": "ข้อความนี้ไม่ระบุตัวยาทั้งหมดหรือความเสี่ยงจากยาบรรเทาคัดจมูก"
   },
   {
    "text": "ตรวจชื่อสามัญ ความแรงและข้อควรระวังของส่วนประกอบทุกตัว",
    "rationale": "ยาสูตรผสมอาจมีตัวยาบรรเทาคัดจมูก ยาแก้แพ้ หรือยาแก้ปวดซ้ำกัน ชื่อการค้าอย่างเดียวจึงไม่พอสำหรับการรวมขนาดยา"
   },
   {
    "text": "เลือกใช้ทั้งคู่แต่เว้นกันหนึ่งชั่วโมง",
    "rationale": "การเว้นช่วงสั้นไม่ได้แก้ปัญหาขนาดรวมต่อวันหรือข้อห้ามใช้"
   }
  ],
  "correct": 2,
  "clinicalNote": "ยาสูตรผสมอาจมีตัวยาบรรเทาคัดจมูก ยาแก้แพ้ หรือยาแก้ปวดซ้ำกัน ชื่อการค้าอย่างเดียวจึงไม่พอสำหรับการรวมขนาดยา",
  "issues": [],
  "independentApproval": false
 },
 "ple-02-06": {
  "id": "ple-02-06",
  "sourceId": "ple",
  "title": "ความแตกต่างของยาควบคุมและยาบรรเทา",
  "pages": "31–36",
  "topic": "ระบบทางเดินหายใจ",
  "skill": "สอนใช้ยาและอุปกรณ์",
  "sourceUnit": "บท 2 ระบบทางเดินหายใจ · ข้อ 32–42",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Recommendations | Asthma: diagnosis, monitoring and chronic asthma management (BTS, NICE, SIGN) | Guidance | NICE",
    "url": "https://www.nice.org.uk/guidance/ng245/chapter/Recommendations",
    "locator": "NG245 หมวด Inhalers และ Pharmacological management in people aged 12 and over รวมคำอธิบายการใช้ยาแบบ MART"
   }
  ],
  "key": "ple-02-06",
  "prompt": "ผู้เรียนมีเครื่องสูดสองชนิดแต่กำหนดหน้าที่ตามสีตัวเครื่องเพียงอย่างเดียว ควรระบุจากอะไร",
  "options": [
   {
    "text": "ถือว่าเครื่องสีเดียวกันเป็นยาชนิดเดียวกันเสมอ",
    "rationale": "สีไม่ใช่มาตรฐานยืนยันตัวยาหรือหน้าที่ของเครื่องทุกยี่ห้อ"
   },
   {
    "text": "ใช้ยาสูดที่มีสเตียรอยด์ผสมยาขยายหลอดลมทุกสูตรเป็นยาบรรเทา",
    "rationale": "ยาผสมทุกชนิดไม่ได้มีข้อบ่งใช้หรือหลักฐานให้บรรเทาอาการทันที"
   },
   {
    "text": "ตรวจชื่อยา อุปกรณ์ และแผนใช้เฉพาะบุคคลแล้วให้ผู้ใช้สาธิต",
    "rationale": "แผน MART บางแผนใช้เครื่องที่มียาสูตรเหมาะสมทั้งประจำและเมื่อมีอาการ ต้องตรวจตัวยา คำสั่ง และขนาดสูงสุดตามแผนของคนไข้"
   },
   {
    "text": "แยกเครื่องใช้ประจำกับเครื่องเมื่อมีอาการจากขนาดกล่อง",
    "rationale": "ขนาดบรรจุไม่บอกบทบาทที่กำหนดไว้ในแผนรักษา"
   }
  ],
  "correct": 2,
  "clinicalNote": "แผน MART บางแผนใช้เครื่องที่มียาสูตรเหมาะสมทั้งประจำและเมื่อมีอาการ ต้องตรวจตัวยา คำสั่ง และขนาดสูงสุดตามแผนของคนไข้",
  "issues": [],
  "independentApproval": false
 },
 "ple-03-01": {
  "id": "ple-03-01",
  "sourceId": "ple",
  "title": "เลือดติดกระดาษชำระ",
  "pages": "47–48",
  "topic": "ระบบทางเดินอาหาร",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 3 ระบบทางเดินอาหาร · ข้อ 1–4",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Bleeding from the bottom (rectal bleeding) - NHS",
    "url": "https://www.nhs.uk/symptoms/bleeding-from-the-bottom-rectal-bleeding/",
    "locator": "NHS Rectal bleeding หัวข้อ When to seek help กรณีมีเลือดออกและน้ำหนักลดโดยไม่ตั้งใจ"
   }
  ],
  "key": "ple-03-01",
  "prompt": "ผู้ใหญ่คิดว่ามีริดสีดวง แต่ถ่ายมีเลือดเป็นซ้ำและน้ำหนักลด ควรทำอย่างไร",
  "options": [
   {
    "text": "ใช้สีแดงสดของเลือดยืนยันริดสีดวง",
    "rationale": "สีช่วยบรรยายอาการแต่ไม่ยืนยันตำแหน่งหรือสาเหตุแน่นอน"
   },
   {
    "text": "ส่งประเมินสาเหตุเลือดออกและอาการร่วมโดยไม่สรุปเองว่าเกิดจากริดสีดวง",
    "rationale": "เลือดออกซ้ำร่วมกับน้ำหนักลดเป็นเหตุให้เร่งประเมินโรคลำไส้รวมถึงมะเร็ง แพทย์เลือกการตรวจตามอายุ อาการ และเส้นทางส่งต่อ"
   },
   {
    "text": "แนะนำยาทาริดสีดวงอย่างเดียวแล้วรอจนเลือดออกมากขึ้น",
    "rationale": "เลือดเพียงเล็กน้อยอาจพบในโรคลำไส้สำคัญ น้ำหนักลดทำให้ควรตรวจหาสาเหตุ"
   },
   {
    "text": "งดยาที่ผู้ป่วยใช้ประจำทั้งหมดก่อนส่งตรวจ",
    "rationale": "รายการยาช่วยประเมินความเสี่ยงเลือดออก การงดยาทั้งหมดเองอาจเกิดอันตราย"
   }
  ],
  "correct": 1,
  "clinicalNote": "เลือดออกซ้ำร่วมกับน้ำหนักลดเป็นเหตุให้เร่งประเมินโรคลำไส้รวมถึงมะเร็ง แพทย์เลือกการตรวจตามอายุ อาการ และเส้นทางส่งต่อ",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-03-02": {
  "id": "ple-03-02",
  "sourceId": "ple",
  "title": "ท้องเสียขณะตั้งครรภ์",
  "pages": "48–49",
  "topic": "ระบบทางเดินอาหาร",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 3 ระบบทางเดินอาหาร · ข้อ 5–8",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS Healthier Together · Diarrhoea and vomiting in pregnancy",
    "url": "https://www.hwehealthiertogether.nhs.uk/pregnant-women/worried-you-are-unwell-during-pregnancy/diarrhoea-and-vomiting",
    "locator": "Healthier Together NHS หัวข้อ Diarrhoea and vomiting in pregnancy เกณฑ์ดื่มน้ำไม่ได้และปัสสาวะลดลง"
   }
  ],
  "key": "ple-03-02",
  "prompt": "ผู้ตั้งครรภ์อาเจียนจนเก็บน้ำไม่ได้และถ่ายเหลวหลายครั้ง ควรให้ความสำคัญกับสิ่งใด",
  "options": [
   {
    "text": "งดน้ำทุกชนิดจนกว่าอาเจียนจะหยุด",
    "rationale": "การงดน้ำเพิ่มความเสี่ยงขาดน้ำ"
   },
   {
    "text": "สรุปว่าเป็นแพ้ท้องปกติเพราะกำลังตั้งครรภ์",
    "rationale": "อาการถ่ายเหลวและดื่มไม่ได้ต้องประเมินสาเหตุและความรุนแรง"
   },
   {
    "text": "ส่งประเมินภาวะขาดน้ำอย่างเร่งด่วนและแจ้งการตั้งครรภ์",
    "rationale": "อาเจียนจนเก็บของเหลวไม่ได้ร่วมกับสูญเสียน้ำทางอุจจาระเสี่ยงขาดน้ำ ต้องประเมินอาการของผู้ตั้งครรภ์และเลือกการดูแลที่เหมาะสม"
   },
   {
    "text": "ซื้อยาแก้ท้องเสียก่อนแล้วรอดูหลายวัน",
    "rationale": "ยาบรรเทาอาการไม่แก้การสูญเสียน้ำเมื่อรับประทานทดแทนไม่ได้"
   }
  ],
  "correct": 2,
  "clinicalNote": "อาเจียนจนเก็บของเหลวไม่ได้ร่วมกับสูญเสียน้ำทางอุจจาระเสี่ยงขาดน้ำ ต้องประเมินอาการของผู้ตั้งครรภ์และเลือกการดูแลที่เหมาะสม",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-03-03": {
  "id": "ple-03-03",
  "sourceId": "ple",
  "title": "อาการลิ้นปี่ระหว่างใช้ยาแก้ปวด",
  "pages": "49–51",
  "topic": "ระบบทางเดินอาหาร",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 3 ระบบทางเดินอาหาร · ข้อ 9–14",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Vomiting blood - NHS",
    "url": "https://www.nhs.uk/symptoms/vomiting-blood/",
    "locator": "NHS Vomiting blood หัวข้อ Immediate action required เมื่ออาเจียนเป็นเลือดร่วมกับหน้ามืด และสาเหตุจากยาที่เกี่ยวข้อง"
   }
  ],
  "key": "ple-03-03",
  "prompt": "ผู้ที่กิน NSAID ทุกวันมีอาเจียนเป็นเลือดสดและรู้สึกหน้ามืดในร้านยา ควรทำอะไรเป็นอันดับแรก",
  "options": [
   {
    "text": "กินยาลดกรดแล้วลองรับประทานอาหาร",
    "rationale": "การบรรเทาแสบร้อนไม่ได้หยุดเลือดออกหรือบอกความรุนแรง"
   },
   {
    "text": "นัดตรวจหาเชื้อในกระเพาะสัปดาห์หน้า",
    "rationale": "การตรวจเชื้ออาจมีบทบาทภายหลังแต่ไม่ทดแทนการประเมินฉุกเฉิน"
   },
   {
    "text": "เรียกทีมแพทย์ฉุกเฉินเพื่อประเมินเลือดออก และแจ้งชื่อยาที่ผู้ป่วยใช้",
    "rationale": "อาเจียนเป็นเลือดร่วมกับหน้ามืดอาจหมายถึงเลือดออกทางเดินอาหารและระบบไหลเวียนเริ่มไม่คงที่ ต้องเรียกทีมฉุกเฉิน แจ้ง NSAID และยาที่เพิ่มความเสี่ยงเลือดออก"
   },
   {
    "text": "เปลี่ยนยาต้านอักเสบเป็นอีกชนิดทันที",
    "rationale": "ต้องประเมินเลือดออกเร่งด่วนก่อนตัดสินใจเรื่องยาแก้ปวด"
   }
  ],
  "correct": 2,
  "clinicalNote": "อาเจียนเป็นเลือดร่วมกับหน้ามืดอาจหมายถึงเลือดออกทางเดินอาหารและระบบไหลเวียนเริ่มไม่คงที่ ต้องเรียกทีมฉุกเฉิน แจ้ง NSAID และยาที่เพิ่มความเสี่ยงเลือดออก",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-03-04": {
  "id": "ple-03-04",
  "sourceId": "ple",
  "title": "ประเมินการขาดน้ำในเด็ก",
  "pages": "51–52",
  "topic": "ระบบทางเดินอาหาร",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 3 ระบบทางเดินอาหาร · ข้อ 15–18",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG84 · Diarrhoea and vomiting caused by gastroenteritis in under 5s",
    "url": "https://www.nice.org.uk/guidance/cg84/chapter/Recommendations",
    "locator": "NICE CG84 หมวด 1.2 Assessing dehydration and shock ตาราง 1 ความรู้สึกตัวและปริมาณปัสสาวะ"
   }
  ],
  "key": "ple-03-04",
  "prompt": "เด็กเล็กถ่ายเป็นน้ำและอาเจียน ผู้ดูแลแจ้งว่าปัสสาวะน้อยลง คำถามใดมีประโยชน์",
  "options": [
   {
    "text": "ถามยี่ห้อผ้าอ้อมเป็นข้อมูลหลัก",
    "rationale": "จำนวนผ้าอ้อมเปียกที่ลดลงมีความหมายมากกว่ายี่ห้อ"
   },
   {
    "text": "ถามเฉพาะกลิ่นของอุจจาระ",
    "rationale": "กลิ่นไม่บอกสถานะการไหลเวียนหรือระดับการขาดน้ำ"
   },
   {
    "text": "ถามปริมาณน้ำที่ดื่มได้ ความรู้สึกตัว และปัสสาวะครั้งสุดท้ายเพื่อประเมินความเร่งด่วน",
    "rationale": "ปัสสาวะน้อยลงเป็นเบาะแสของการขาดน้ำในเด็กเล็ก ต้องประเมินโดยเร็วว่าดื่มได้หรือไม่ มีซึม หายใจผิดปกติ หรือการไหลเวียนไม่ดีร่วมด้วยหรือไม่"
   },
   {
    "text": "ให้ผู้ดูแลนับมื้ออาหารแข็งย้อนหลังอย่างเดียว",
    "rationale": "เด็กอาจกินอาหารลดลงแต่ข้อมูลการรับของเหลวและน้ำที่เสียมีผลต่อความเร่งด่วนมากกว่า"
   }
  ],
  "correct": 2,
  "clinicalNote": "ปัสสาวะน้อยลงเป็นเบาะแสของการขาดน้ำในเด็กเล็ก ต้องประเมินโดยเร็วว่าดื่มได้หรือไม่ มีซึม หายใจผิดปกติ หรือการไหลเวียนไม่ดีร่วมด้วยหรือไม่",
  "issues": [],
  "independentApproval": false
 },
 "ple-03-05": {
  "id": "ple-03-05",
  "sourceId": "ple",
  "title": "ประวัติแพ้ยากับการรักษาแผล",
  "pages": "52–54",
  "topic": "ระบบทางเดินอาหาร",
  "skill": "ประเมินและบันทึกประวัติแพ้ยา",
  "sourceUnit": "บท 3 ระบบทางเดินอาหาร · ข้อ 19–22",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Recommendations | Drug allergy: diagnosis and management | Guidance | NICE",
    "url": "https://www.nice.org.uk/guidance/cg183/chapter/Recommendations",
    "locator": "NICE CG183 ข้อ 1.2.3 Documenting new suspected drug allergic reactions รวมชื่อยา ระยะเวลา จำนวนครั้งที่รับยา และลักษณะอาการ"
   }
  ],
  "key": "ple-03-05",
  "prompt": "ผู้มีแผลกระเพาะได้รับแผนรักษาเชื้อ แต่ระบบแจ้งแพ้ยากลุ่มเพนิซิลลินโดยไม่มีรายละเอียด ควรทวนอะไร",
  "options": [
   {
    "text": "บันทึกว่าแพ้ยาปฏิชีวนะทุกกลุ่ม",
    "rationale": "คำระบุที่กว้างเกินไปอาจทำให้เลี่ยงยาที่เหมาะสมโดยไม่จำเป็น"
   },
   {
    "text": "ลบประวัติแพ้เพราะผู้ป่วยจำชื่อยาไม่ได้",
    "rationale": "การไม่มีรายละเอียดไม่ยืนยันว่าปลอดภัย ต้องตามหลักฐานเดิมและบันทึกสิ่งที่ยังไม่ทราบ"
   },
   {
    "text": "เลือกยา penicillin แล้วให้ลองกินเองที่บ้านเพื่อยืนยัน",
    "rationale": "การทดสอบด้วยยาต้องพิจารณาความเสี่ยงและสถานที่ที่เหมาะสมโดยผู้เชี่ยวชาญ"
   },
   {
    "text": "สอบถามชื่อยา เวลาจนเกิดอาการ ลักษณะอาการและความรุนแรง แล้วแจ้งผู้วางแผนรักษา",
    "rationale": "รายละเอียดที่บันทึกได้ช่วยแยกอาการไม่พึงประสงค์ทั่วไปจากการแพ้ที่เป็นอันตราย และทำให้ทีมเลือกสูตรกำจัด H. pylori ได้อย่างเหมาะสม"
   }
  ],
  "correct": 3,
  "clinicalNote": "รายละเอียดที่บันทึกได้ช่วยแยกอาการไม่พึงประสงค์ทั่วไปจากการแพ้ที่เป็นอันตราย และทำให้ทีมเลือกสูตรกำจัด H. pylori ได้อย่างเหมาะสม",
  "issues": [],
  "independentApproval": false
 },
 "ple-03-06": {
  "id": "ple-03-06",
  "sourceId": "ple",
  "title": "ถ่ายเป็นน้ำหลังรับประทานอาหาร",
  "pages": "54",
  "topic": "ระบบทางเดินอาหาร",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 3 ระบบทางเดินอาหาร · ข้อ 23",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Diarrhoea and vomiting - NHS",
    "url": "https://www.nhs.uk/symptoms/diarrhoea-and-vomiting/",
    "locator": "NHS Diarrhoea and vomiting หัวข้อ How to treat diarrhoea and vomiting yourself และ A pharmacist can help รวม oral rehydration sachets"
   }
  ],
  "key": "ple-03-06",
  "prompt": "ผู้ใหญ่ถ่ายเป็นน้ำมาไม่นาน ไม่มีไข้ ไม่มีเลือดปน รู้สึกตัวดีและจิบน้ำได้ ควรประเมินและดูแลเบื้องต้นอย่างไร",
  "options": [
   {
    "text": "เริ่มยาปฏิชีวนะทันทีจากการกินอาหารนอกบ้าน",
    "rationale": "อาการถ่ายเหลวเฉียบพลันจำนวนมากหายเอง ประวัติอาหารอย่างเดียวไม่ชี้ข้อบ่งใช้ยาปฏิชีวนะ"
   },
   {
    "text": "ใช้เฉพาะจำนวนครั้งที่ถ่ายตัดสินว่ารักษาที่บ้านได้",
    "rationale": "ต้องดูการดื่ม ปัสสาวะ อาการร่วมและปัจจัยเสี่ยงด้วย"
   },
   {
    "text": "ให้จำกัดน้ำเพื่อให้อุจจาระเป็นก้อนเร็วขึ้น",
    "rationale": "การจำกัดน้ำเพิ่มความเสี่ยงต่อภาวะขาดน้ำ"
   },
   {
    "text": "ประเมินการขาดน้ำ แนะนำดื่มทดแทนหรือใช้สารละลายเกลือแร่ และบอกอาการที่ต้องมารับการตรวจ",
    "rationale": "ผู้ที่ยังจิบได้ควรทดแทนของเหลวและใช้สารละลายเกลือแร่ชนิดรับประทานตามความเหมาะสม หากดื่มไม่ได้ ปัสสาวะน้อย หรือถ่ายเป็นเลือดต้องประเมินเพิ่มเติม"
   }
  ],
  "correct": 3,
  "clinicalNote": "ผู้ที่ยังจิบได้ควรทดแทนของเหลวและใช้สารละลายเกลือแร่ชนิดรับประทานตามความเหมาะสม หากดื่มไม่ได้ ปัสสาวะน้อย หรือถ่ายเป็นเลือดต้องประเมินเพิ่มเติม",
  "issues": [],
  "independentApproval": false
 },
 "ple-03-07": {
  "id": "ple-03-07",
  "sourceId": "ple",
  "title": "ประเมินอาการกรดไหลย้อน",
  "pages": "54–56",
  "topic": "ระบบทางเดินอาหาร",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 3 ระบบทางเดินอาหาร · ข้อ 24–27",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Gastro-oesophageal reflux disease and dyspepsia in adults: investigation and management",
    "url": "https://www.nice.org.uk/guidance/cg184/resources/gastrooesophageal-reflux-disease-and-dyspepsia-in-adults-investigation-and-management-pdf-35109812699845#page=17",
    "locator": "NICE CG184 หมวด 1.3 Referral guidance และ 1.4 Interventions for uninvestigated dyspepsia การทบทวนยาร่วมและสาเหตุอื่น"
   }
  ],
  "key": "ple-03-07",
  "prompt": "ผู้มีอาการแสบร้อนกลางอกหลังอาหารต่อเนื่อง แม้รับยาลดกรดจากหลายร้าน ควรทบทวนอย่างไร",
  "options": [
   {
    "text": "เพิ่มยาลดกรดทุกตัวพร้อมกันเมื่อมีอาการ",
    "rationale": "การใช้ซ้ำไม่แก้สาเหตุและทำให้ประเมินผลรายตัวได้ยาก"
   },
   {
    "text": "ยืนยันกรดไหลย้อนจากอาการเพียงข้อเดียว",
    "rationale": "อาการคล้ายกันอาจมีสาเหตุจากยา โรคทางเดินอาหาร หรือโรคอื่น"
   },
   {
    "text": "ให้ซื้อยาเดิมต่อไปโดยไม่ถามการกลืนและน้ำหนัก",
    "rationale": "อาการเตือนมีผลต่อการส่งต่อและไม่ควรถูกกลบด้วยยาบรรเทาอาการ"
   },
   {
    "text": "ตรวจรายการยาที่ใช้จริง ความถี่อาการ และสัญญาณอันตรายก่อนเสนอแผนต่อ",
    "rationale": "อาการซ้ำแม้ใช้ยาจากหลายแหล่งควรทบทวนการใช้ยาจริงและถามอาการเตือน เช่น กลืนลำบาก น้ำหนักลด หรือเลือดออก เพื่อเลือกการตรวจต่อ"
   }
  ],
  "correct": 3,
  "clinicalNote": "อาการซ้ำแม้ใช้ยาจากหลายแหล่งควรทบทวนการใช้ยาจริงและถามอาการเตือน เช่น กลืนลำบาก น้ำหนักลด หรือเลือดออก เพื่อเลือกการตรวจต่อ",
  "issues": [],
  "independentApproval": false
 },
 "ple-03-08": {
  "id": "ple-03-08",
  "sourceId": "ple",
  "title": "แน่นท้องกับยาหลายชนิด",
  "pages": "54–56",
  "topic": "ระบบทางเดินอาหาร",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 3 ระบบทางเดินอาหาร · ข้อ 28–29",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Antacids",
    "url": "https://www.nhs.uk/medicines/antacids/",
    "locator": "NHS Antacids หัวข้อ Common types และ Taking antacids with other medicines ความเสี่ยงรบกวนการดูดซึม"
   }
  ],
  "key": "ple-03-08",
  "prompt": "ผู้มีอาการอาหารไม่ย่อยซื้อยาลดกรดหลายยี่ห้อและสนใจเพิ่มยาอีกตัว ควรทำอะไร",
  "options": [
   {
    "text": "ใช้ทุกยี่ห้อพร้อมยาประจำเพื่อให้จำง่าย",
    "rationale": "ยาลดกรดรบกวนการดูดซึมยาบางชนิด"
   },
   {
    "text": "เลือกตามรสชาติ ถ้ารสต่างกันตัวยาต้องต่างกัน",
    "rationale": "รสชาติไม่ใช่ตัวระบุส่วนประกอบหรือปริมาณ"
   },
   {
    "text": "ตรวจส่วนประกอบและยาที่ใช้อยู่ พร้อมประเมินอาการก่อนเพิ่มยา",
    "rationale": "ส่วนประกอบของยาลดกรดอาจซ้ำหรือกระทบการดูดซึมยาประจำ ต้องทวนชื่อและกำหนดระยะห่างตามยาจริง"
   },
   {
    "text": "เพิ่มขนาดทุกตัวเมื่ออิ่มแน่นมากขึ้น",
    "rationale": "อาการที่เป็นซ้ำต้องประเมินสาเหตุก่อนเพิ่มยาหลายชนิด"
   }
  ],
  "correct": 2,
  "clinicalNote": "ส่วนประกอบของยาลดกรดอาจซ้ำหรือกระทบการดูดซึมยาประจำ ต้องทวนชื่อและกำหนดระยะห่างตามยาจริง",
  "issues": [],
  "independentApproval": false
 },
 "ple-03-09": {
  "id": "ple-03-09",
  "sourceId": "ple",
  "title": "ท้องผูกระหว่างตั้งครรภ์",
  "pages": "56–57",
  "topic": "ระบบทางเดินอาหาร",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 3 ระบบทางเดินอาหาร · ข้อ 30–32",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Common health problems in pregnancy",
    "url": "https://www.nhs.uk/pregnancy/common-symptoms/common-health-problems/",
    "locator": "NHS Common health problems in pregnancy หัวข้อ Constipation in pregnancy ใยอาหาร น้ำ กิจกรรม และธาตุเหล็ก"
   }
  ],
  "key": "ple-03-09",
  "prompt": "ผู้ตั้งครรภ์เริ่มถ่ายยากหลังได้ยาเสริม ขอคำแนะนำก่อนซื้อยาระบาย ควรเก็บข้อมูลอะไร",
  "options": [
   {
    "text": "ถามชนิดยาเสริม การดื่มน้ำ ใยอาหาร และอาการร่วมเพื่อเลือกแนวทางที่เหมาะกับครรภ์",
    "rationale": "ธาตุเหล็กอาจทำให้ท้องผูก ควรถามสัญญาณเตือนและหารือปรับวิธีดูแลหรือรูปแบบยาเสริมกับทีมฝากครรภ์"
   },
   {
    "text": "เลือกยาระบายออกฤทธิ์แรงที่สุดตั้งแต่เริ่ม",
    "rationale": "การประเมินสาเหตุ อาหาร น้ำ และความปลอดภัยในครรภ์ช่วยเลือกแนวทางที่เหมาะกว่า"
   },
   {
    "text": "ลดการดื่มน้ำเพื่อให้อาการแน่นท้องลดลง",
    "rationale": "การดื่มไม่พออาจทำให้อุจจาระแข็งขึ้น"
   },
   {
    "text": "หยุดธาตุเหล็กที่สั่งไว้ตลอดครรภ์ทันที",
    "rationale": "ต้องดูข้อบ่งใช้และหารือทีมรักษาก่อนเปลี่ยนยาเสริม"
   }
  ],
  "correct": 0,
  "clinicalNote": "ธาตุเหล็กอาจทำให้ท้องผูก ควรถามสัญญาณเตือนและหารือปรับวิธีดูแลหรือรูปแบบยาเสริมกับทีมฝากครรภ์",
  "issues": [],
  "independentApproval": false
 },
 "ple-03-10": {
  "id": "ple-03-10",
  "sourceId": "ple",
  "title": "ถ่ายมีเลือดและไข้",
  "pages": "57–58",
  "topic": "ระบบทางเดินอาหาร",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 3 ระบบทางเดินอาหาร · ข้อ 33–40",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Diarrhoea and vomiting - NHS",
    "url": "https://www.nhs.uk/symptoms/diarrhoea-and-vomiting/",
    "locator": "NHS Diarrhoea and vomiting หัวข้อ Urgent advice เมื่อถ่ายเป็นเลือด และอาการขาดน้ำรุนแรง"
   }
  ],
  "key": "ple-03-10",
  "prompt": "ผู้มาร้านยามีไข้และถ่ายเหลวเปลี่ยนเป็นถ่ายมีเลือด ควรจัดการอย่างไร",
  "options": [
   {
    "text": "เริ่มยาหยุดถ่ายเองแล้วเฝ้าดูที่บ้านหลายวัน",
    "rationale": "การถ่ายเป็นเลือดร่วมกับไข้ต้องตรวจหาสาเหตุก่อนเลือกยาที่ลดการเคลื่อนไหวลำไส้"
   },
   {
    "text": "ส่งประเมินเร่งด่วนและสื่อสารประวัติไข้ เลือดในอุจจาระ และการดื่มน้ำ",
    "rationale": "ไข้ร่วมกับถ่ายเป็นเลือดต้องได้รับการประเมินในวันนั้น ประวัติการดื่มได้หรือไม่ ระดับรู้สึกตัวและปัสสาวะช่วยจัดความเร่งด่วน"
   },
   {
    "text": "เลือกยาปฏิชีวนะตามสีอุจจาระ",
    "rationale": "สีไม่สามารถระบุเชื้อและความจำเป็นของยาปฏิชีวนะได้"
   },
   {
    "text": "รอให้น้ำหนักลดก่อนพบแพทย์",
    "rationale": "ภาวะติดเชื้อหรือขาดน้ำอาจรุนแรงขึ้นได้ก่อนน้ำหนักเปลี่ยนชัดเจน"
   }
  ],
  "correct": 1,
  "clinicalNote": "ไข้ร่วมกับถ่ายเป็นเลือดต้องได้รับการประเมินในวันนั้น ประวัติการดื่มได้หรือไม่ ระดับรู้สึกตัวและปัสสาวะช่วยจัดความเร่งด่วน",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-03-11": {
  "id": "ple-03-11",
  "sourceId": "ple",
  "title": "ภาพเปรียบเทียบโครงสร้างยาในระบบทางเดินอาหาร",
  "pages": "58–61",
  "topic": "ระบบทางเดินอาหาร",
  "skill": "ตรวจสอบภาพและหลักฐาน",
  "sourceUnit": "บท 3 ระบบทางเดินอาหาร · ข้อ 35–40 · PDF หน้า 58–61",
  "status": "needs-review",
  "verification": "needs-review",
  "refs": [
   {
    "title": "NIH PubChem · Search by Chemical Structure or Formula",
    "url": "https://pubchem.ncbi.nlm.nih.gov/docs/structure-search",
    "locator": "Starting Points · Identity search using a chemical structure; ใช้เทียบเอกลักษณ์โครงสร้างภายหลังจัดทำภาพใหม่"
   }
  ],
  "key": "ple-03-11",
  "prompt": "ผู้ตรวจจะใช้แกนกลางและตำแหน่งหมู่แทนที่ใดเป็นหลักจำแนก เมื่อออกแบบโจทย์โครงสร้างยาในระบบทางเดินอาหารขึ้นใหม่?",
  "options": [
   {
    "text": "การเทียบหมู่ที่มีเหมือนกัน",
    "rationale": "จุดทวนสอบสำหรับผู้ตรวจอิสระ เพื่อตรวจว่าข้อมูลของข้อหนึ่งไม่ถูกนำมาโยงกับอีกข้อ"
   },
   {
    "text": "การระบุตำแหน่งหมู่แทนที่",
    "rationale": "จุดทวนสอบสำหรับอาจารย์ผู้ออกข้อใหม่ เพื่อลดความคลาดเคลื่อนเมื่อวางคำถามเทียบกับภาพ"
   },
   {
    "text": "การทวนว่าตัวเลือกใหม่ให้คำตอบเดียว",
    "rationale": "จุดทวนสอบก่อนใช้จริง เพื่อยืนยันความชัดเจนของสื่อและความเป็นคำตอบเดียวในโจทย์ใหม่"
   },
   {
    "text": "การแยกแกนกลางของโมเลกุล",
    "rationale": "จุดทวนสอบสำหรับอาจารย์ผู้ออกข้อใหม่ เพื่อระบุว่าผู้เรียนต้องสังเกตลักษณะใด"
   }
  ],
  "correct": null,
  "clinicalNote": "ภาพต้นฉบับแสดงแกนกลางคล้ายกันหลายข้อและมีการเปรียบเทียบภาพข้ามรูป ต้องระบุคุณสมบัติที่แยกตัวเลือกแต่ละตัวได้ในภาพสำหรับแบบฝึกใหม่",
  "issues": [
   "ตรวจเอกสารต้นฉบับจากภาพจริงแล้ว ภาพอ่านได้",
   "รอภาพใหม่ที่มีสิทธิ์ใช้และการตรวจจับคู่โจทย์กับตัวเลือกโดยอาจารย์อิสระก่อนกำหนดเฉลย",
   "ไม่คัดลอกภาพ ตัวอักษรเฉลย หรือหมายเหตุเขียนมือจากต้นฉบับ"
  ],
  "independentApproval": false
 },
 "ple-04-01": {
  "id": "ple-04-01",
  "sourceId": "ple",
  "title": "ติดตามอาการระหว่างรักษาวัณโรค",
  "pages": "70–71",
  "topic": "โรคติดเชื้อ",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 4 โรคติดเชื้อ · ข้อ 1–5",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "CDC · Adverse Events During TB Treatment",
    "url": "https://www.cdc.gov/tb/hcp/treatment/adverse-events.html",
    "locator": "CDC Adverse Events During TB Treatment หัวข้อ Patient education และตาราง Hepatic toxicity เทียบกับ Discoloration of body fluids"
   }
  ],
  "key": "ple-04-01",
  "prompt": "ผู้ได้รับยาหลายรายการสำหรับวัณโรคมีตัวเหลืองและปัสสาวะเข้ม ควรทำอะไร",
  "options": [
   {
    "text": "ลองปรับเวลากินเป็นหลังอาหารและรอหนึ่งสัปดาห์",
    "rationale": "การเปลี่ยนเวลากินอาจช่วยอาการทางท้องเล็กน้อยแต่ไม่ตอบโจทย์ภาวะสงสัยตับอักเสบ"
   },
   {
    "text": "ให้พักยาวัณโรคมื้อถัดไปตามคำแนะนำกรณีสงสัยพิษต่อตับ ติดต่อทีมวัณโรคทันทีและส่งประเมินเร่งด่วน",
    "rationale": "ตัวเหลืองร่วมปัสสาวะสีน้ำตาลอาจเป็นพิษต่อตับ ต่างจากสีส้มของสารคัดหลั่งที่พบจาก rifampin ต้องประเมินอาการและผลตับก่อนตัดสินใจว่าจะกลับมาใช้ยาใด"
   },
   {
    "text": "อธิบายว่าตัวเหลืองเป็นผลปกติจาก rifampin และใช้ต่อจนถึงนัด",
    "rationale": "rifampin ทำให้สารคัดหลั่งเป็นสีส้มได้ แต่ตัวหรือตาเหลืองเป็นสัญญาณอันตราย"
   },
   {
    "text": "เลือกหยุดยาหนึ่งเม็ดจากสีของเม็ดแล้วเริ่มตัวอื่นต่อเอง",
    "rationale": "สีของยาไม่บอกสาเหตุ ทีมวัณโรคต้องทบทวนทั้งสูตรและวางแผนการเริ่มยาใหม่"
   }
  ],
  "correct": 1,
  "clinicalNote": "ตัวเหลืองร่วมปัสสาวะสีน้ำตาลอาจเป็นพิษต่อตับ ต่างจากสีส้มของสารคัดหลั่งที่พบจาก rifampin ต้องประเมินอาการและผลตับก่อนตัดสินใจว่าจะกลับมาใช้ยาใด",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-04-02": {
  "id": "ple-04-02",
  "sourceId": "ple",
  "title": "วัณโรคร่วมกับการรักษาเอชไอวี",
  "pages": "70–73",
  "topic": "โรคติดเชื้อ",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 4 โรคติดเชื้อ · ข้อ 6–16",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Tuberculosis/HIV Coinfection | NIH",
    "url": "https://clinicalinfo.hiv.gov/en/guidelines/hiv-clinical-guidelines-adult-and-adolescent-arv/coinfections-tuberculosis-hiv?view=full",
    "locator": "NIH Adult and Adolescent ARV Guidelines หัวข้อ Drug Interaction Considerations ระหว่าง rifampin, rifabutin, rifapentine กับ ARV"
   }
  ],
  "key": "ple-04-02",
  "prompt": "ทีมจะเริ่มยาที่มี rifamycin ให้ผู้ใช้ยาต้านไวรัสอยู่ ควรทำอะไรก่อนอนุมัติแผน",
  "options": [
   {
    "text": "เลื่อนยาแต่ละกลุ่มให้ห่างกันสองชั่วโมงเพียงอย่างเดียว",
    "rationale": "การกระตุ้นเอนไซม์คงอยู่ข้ามมื้อ การแยกเวลาจึงไม่เพียงพอ"
   },
   {
    "text": "ตรวจอันตรกิริยาระหว่างสูตรจริงทั้งสองชุดและหารือผู้ดูแลร่วมกัน",
    "rationale": "ยาในกลุ่ม rifamycin กระตุ้นเอนไซม์หรือตัวขนส่งได้ต่างกัน ผลต่อระดับยาต้านไวรัสจึงขึ้นกับคู่ยา บางคู่ต้องเปลี่ยนสูตรหรือห้ามใช้ร่วม"
   },
   {
    "text": "กำหนดว่าทุกยาในกลุ่ม rifamycin ใช้แทนกันได้โดยไม่เปลี่ยนแผน",
    "rationale": "แต่ละตัวมีศักยภาพเกิดอันตรกิริยาและการปรับยาที่ต่างกัน"
   },
   {
    "text": "หยุดยาต้านไวรัสเองตลอดการรักษาวัณโรค",
    "rationale": "การหยุด ART มีผลต่อการควบคุมไวรัส การจัดการควรใช้แผนร่วมจากทีมผู้รักษา"
   }
  ],
  "correct": 1,
  "clinicalNote": "ยาในกลุ่ม rifamycin กระตุ้นเอนไซม์หรือตัวขนส่งได้ต่างกัน ผลต่อระดับยาต้านไวรัสจึงขึ้นกับคู่ยา บางคู่ต้องเปลี่ยนสูตรหรือห้ามใช้ร่วม",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-04-03": {
  "id": "ple-04-03",
  "sourceId": "ple",
  "title": "ปัสสาวะแสบขัดกับอาการใหม่",
  "pages": "75–77",
  "topic": "โรคติดเชื้อ",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 4 โรคติดเชื้อ · ข้อ 17–23",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Recommendations | Pyelonephritis (acute): antimicrobial prescribing | Guidance | NICE",
    "url": "https://www.nice.org.uk/guidance/ng111/chapter/recommendations",
    "locator": "NICE NG111 หมวด 1.1 การประเมิน pyelonephritis และ Referral and seeking specialist advice โดยเฉพาะ systemic illness หรือ sepsis"
   }
  ],
  "key": "ple-04-03",
  "prompt": "ผู้ใหญ่ที่เริ่มมีปัสสาวะแสบขัด ต่อมามีไข้และปวดสีข้าง ควรประเมินอะไร",
  "options": [
   {
    "text": "รอให้มีปัสสาวะเป็นเลือดก่อนส่งประเมิน",
    "rationale": "กรวยไตอักเสบอาจไม่มีเลือดที่เห็นได้ด้วยตา"
   },
   {
    "text": "ใช้สีหรือกลิ่นปัสสาวะเลือกชนิดยาปฏิชีวนะ",
    "rationale": "ต้องประเมินการติดเชื้อ ความรุนแรง การเพาะเชื้อและบริบทของผู้ป่วย"
   },
   {
    "text": "ดูแลเป็นกระเพาะปัสสาวะอักเสบธรรมดาเพราะเริ่มจากปัสสาวะแสบ",
    "rationale": "การเกิดไข้และปวดสีข้างเปลี่ยนระดับความกังวลและตัวเลือกการรักษา"
   },
   {
    "text": "ส่งประเมินการติดเชื้อทางเดินปัสสาวะส่วนบนและความรุนแรง",
    "rationale": "ไข้กับปวดสีข้างร่วมอาการทางปัสสาวะเพิ่มความเป็นไปได้ของกรวยไตอักเสบ ต้องประเมินเร็วและหาสัญญาณเจ็บป่วยรุนแรงที่ต้องส่งโรงพยาบาล"
   }
  ],
  "correct": 3,
  "clinicalNote": "ไข้กับปวดสีข้างร่วมอาการทางปัสสาวะเพิ่มความเป็นไปได้ของกรวยไตอักเสบ ต้องประเมินเร็วและหาสัญญาณเจ็บป่วยรุนแรงที่ต้องส่งโรงพยาบาล",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-04-04": {
  "id": "ple-04-04",
  "sourceId": "ple",
  "title": "ตาแดงมีขี้ตา",
  "pages": "77–79",
  "topic": "โรคติดเชื้อ",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 4 โรคติดเชื้อ · ข้อ 24–29",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Red eye - NHS",
    "url": "https://www.nhs.uk/symptoms/red-eye/",
    "locator": "NHS Red eye หัวข้อ Urgent advice เมื่อใส่คอนแทคเลนส์และตาแดง และ Immediate action required เมื่อปวดแพ้แสงหรือสายตาเปลี่ยน"
   }
  ],
  "key": "ple-04-04",
  "prompt": "ผู้ใช้คอนแทคเลนส์มาตรวจตาแดงและปวดตา ควรดำเนินการอย่างไร",
  "options": [
   {
    "text": "ให้หยุดใช้คอนแทคเลนส์และส่งตรวจตาเร่งด่วน",
    "rationale": "ผู้ใช้คอนแทคเลนส์ที่ตาแดงและปวดเสี่ยงกระจกตาอักเสบ ต้องถอดเลนส์และรับการตรวจตาในวันนั้น หากแพ้แสงหรือการมองเห็นลดลงให้ส่งฉุกเฉิน"
   },
   {
    "text": "เปลี่ยนเป็นคอนแทคเลนส์คู่ใหม่แล้วใส่ต่อ",
    "rationale": "การใส่เลนส์ต่อขณะปวดตาอาจทำให้กระจกตาที่อักเสบแย่ลง"
   },
   {
    "text": "ให้ยาหยอดสเตียรอยด์ที่เหลือจากครั้งก่อน",
    "rationale": "ต้องตรวจแยกสาเหตุที่กระจกตาก่อน การใช้สเตียรอยด์เองอาจทำให้การติดเชื้อรุนแรงขึ้น"
   },
   {
    "text": "สรุปว่าเป็นเยื่อบุตาอักเสบไม่รุนแรงจากขี้ตาเพียงอย่างเดียว",
    "rationale": "ขี้ตาไม่ได้ตัดโรคกระจกตา โดยเฉพาะเมื่อมีอาการปวด"
   }
  ],
  "correct": 0,
  "clinicalNote": "ผู้ใช้คอนแทคเลนส์ที่ตาแดงและปวดเสี่ยงกระจกตาอักเสบ ต้องถอดเลนส์และรับการตรวจตาในวันนั้น หากแพ้แสงหรือการมองเห็นลดลงให้ส่งฉุกเฉิน",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-04-05": {
  "id": "ple-04-05",
  "sourceId": "ple",
  "title": "ป้องกันเม็ดเลือดแดงแตกจากยามาลาเรีย",
  "pages": "79–80",
  "topic": "โรคติดเชื้อ",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 4 โรคติดเชื้อ · ข้อ 30–36",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "CDC · Malaria Treatment Tables, June 2026",
    "url": "https://www.cdc.gov/malaria/media/pdfs/2026/06/Malaria-Treatment-Tables_20260624.pdf#page=3",
    "locator": "CDC Malaria Treatment Tables ตาราง Uncomplicated P. vivax or P. ovale ส่วน Anti-relapse treatment และเชิงอรรถเรื่อง quantitative G6PD testing"
   }
  ],
  "key": "ple-04-05",
  "prompt": "ผู้ใหญ่ที่ไม่ตั้งครรภ์รักษามาลาเรีย P. vivax ระยะในเลือดแล้ว ทีมกำลังพิจารณา primaquine แบบรายวันเพื่อป้องกันการกลับเป็นซ้ำจากระยะในตับ แต่ไม่พบข้อมูล G6PD ตามตาราง CDC ควรตรวจสอบอะไรก่อนเริ่ม",
  "options": [
   {
    "text": "ใช้ระดับฮีโมโกลบินปกติแทนผลเอนไซม์",
    "rationale": "ผู้พร่อง G6PD อาจมีฮีโมโกลบินปกติก่อนรับยา"
   },
   {
    "text": "พิจารณาเพียงว่าไม่เคยซีดจากยาแล้วเริ่มได้เลย",
    "rationale": "การไม่มีประวัติอาการไม่ยืนยันว่ากิจกรรมเอนไซม์อยู่ในเกณฑ์ที่ปลอดภัย"
   },
   {
    "text": "ยืนยันผลกิจกรรมเอนไซม์ G6PD เชิงปริมาณและให้ทีมใช้ผลเลือกแผนป้องกันการกลับเป็นซ้ำ",
    "rationale": "ในบริบทการให้ primaquine รายวันเพื่อกำจัดระยะหลบในตับ ต้องทราบการทำงานของ G6PD เชิงปริมาณเพื่อประเมินความเสี่ยงเม็ดเลือดแดงแตก การใช้ยาลดการแพร่เชื้อแบบขนาดต่ำครั้งเดียวมีวัตถุประสงค์ต่างออกไป"
   },
   {
    "text": "ใช้อาการไข้ลดลงหลังรักษาระยะในเม็ดเลือดแทนการตรวจ",
    "rationale": "การตอบสนองต่อการรักษาระยะในเลือดไม่บอกความเสี่ยงเม็ดเลือดแดงแตกจาก primaquine"
   }
  ],
  "correct": 2,
  "clinicalNote": "ในบริบทการให้ primaquine รายวันเพื่อกำจัดระยะหลบในตับ ต้องทราบการทำงานของ G6PD เชิงปริมาณเพื่อประเมินความเสี่ยงเม็ดเลือดแดงแตก การใช้ยาลดการแพร่เชื้อแบบขนาดต่ำครั้งเดียวมีวัตถุประสงค์ต่างออกไป",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-04-06": {
  "id": "ple-04-06",
  "sourceId": "ple",
  "title": "อาการคันรอบทวารเวลากลางคืน",
  "pages": "80–81",
  "topic": "โรคติดเชื้อ",
  "skill": "ให้คำแนะนำและลดการเกิดซ้ำ",
  "sourceUnit": "บท 4 โรคติดเชื้อ · ข้อ 37–40",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Preventing Pinworm Infection | Pinworm Infection | CDC",
    "url": "https://www.cdc.gov/pinworm/prevention/index.html",
    "locator": "CDC Preventing Pinworm Infection หัวข้อ How to prevent infection รวมล้างมือ ทำความสะอาดเล็บ และข้อแนะนำเพื่อป้องกันการติดซ้ำในครัวเรือน"
   }
  ],
  "key": "ple-04-06",
  "prompt": "ครอบครัวกำลังดูแลเด็กที่ได้รับการวินิจฉัยว่ามีพยาธิเข็มหมุด คำแนะนำเพื่อป้องกันการกลับเป็นซ้ำคืออะไร",
  "options": [
   {
    "text": "รักษาเฉพาะเมื่อกลับมาคัน โดยไม่ทบทวนการสัมผัสในบ้าน",
    "rationale": "ผู้สัมผัสอาจไม่มีอาการและเป็นแหล่งติดซ้ำ"
   },
   {
    "text": "เขย่าผ้าปูที่นอนแรง ๆ ทุกเช้าในห้อง",
    "rationale": "การเขย่าผ้าอาจทำให้ไข่กระจาย ควรจัดการผ้าที่ใช้แล้วอย่างระมัดระวัง"
   },
   {
    "text": "ใช้ผ้าเช็ดตัวร่วมกันเมื่อซักทุกสัปดาห์",
    "rationale": "ของใช้ร่วมกันอาจพาไข่พยาธิกลับสู่มือ"
   },
   {
    "text": "ส่งเสริมการล้างมือ ตัดเล็บ และดูแลคนในบ้านตามแผนการรักษา",
    "rationale": "ไข่พยาธิอาจติดมือ เล็บ และของใช้ การรักษาผู้ติดเชื้อและผู้สัมผัสในบ้านพร้อมกันตามความเหมาะสมร่วมกับสุขอนามัยช่วยลดการติดซ้ำ"
   }
  ],
  "correct": 3,
  "clinicalNote": "ไข่พยาธิอาจติดมือ เล็บ และของใช้ การรักษาผู้ติดเชื้อและผู้สัมผัสในบ้านพร้อมกันตามความเหมาะสมร่วมกับสุขอนามัยช่วยลดการติดซ้ำ",
  "issues": [],
  "independentApproval": false
 },
 "ple-04-07": {
  "id": "ple-04-07",
  "sourceId": "ple",
  "title": "โรคติดเชื้อที่ส่งต่อระหว่างคู่เพศสัมพันธ์",
  "pages": "81–83",
  "topic": "โรคติดเชื้อ",
  "skill": "ให้คำแนะนำและลดการเกิดซ้ำ",
  "sourceUnit": "บท 4 โรคติดเชื้อ · ข้อ 41–50",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "CDC · Trichomoniasis, STI Treatment Guidelines",
    "url": "https://www.cdc.gov/std/treatment-guidelines/trichomoniasis.htm",
    "locator": "CDC STI Treatment Guidelines หัวข้อ Other management considerations และ Management of sex partners ของ Trichomoniasis"
   }
  ],
  "key": "ple-04-07",
  "prompt": "หลังรักษา trichomoniasis ผู้รับบริการถามว่าจะป้องกันการติดซ้ำอย่างไร",
  "options": [
   {
    "text": "อธิบายการประเมินและรักษาคู่ พร้อมหลีกเลี่ยงเพศสัมพันธ์จนทั้งคู่รักษาครบและอาการหาย",
    "rationale": "คู่เพศสัมพันธ์อาจมีเชื้อโดยไม่มีอาการ การรักษาคู่พร้อมกันและงดเพศสัมพันธ์จนรักษาครบและอาการหายช่วยลดการติดกลับไปมา"
   },
   {
    "text": "เริ่มมีเพศสัมพันธ์ได้ทันทีที่ผู้รับบริการรู้สึกดีขึ้น",
    "rationale": "อาการดีขึ้นเพียงฝ่ายเดียวไม่ยืนยันว่าทั้งสองฝ่ายรักษาครบ"
   },
   {
    "text": "ให้เฉพาะคู่ที่มีตกขาวหรือปัสสาวะแสบมารักษา",
    "rationale": "ผู้ติดเชื้ออาจไม่มีอาการและยังทำให้เกิดการติดซ้ำ"
   },
   {
    "text": "ใช้การสวนล้างหลังเพศสัมพันธ์แทนการแจ้งคู่",
    "rationale": "การสวนล้างไม่กำจัดเชื้อในคู่และอาจรบกวนสุขภาพช่องคลอด"
   }
  ],
  "correct": 0,
  "clinicalNote": "คู่เพศสัมพันธ์อาจมีเชื้อโดยไม่มีอาการ การรักษาคู่พร้อมกันและงดเพศสัมพันธ์จนรักษาครบและอาการหายช่วยลดการติดกลับไปมา",
  "issues": [],
  "independentApproval": false
 },
 "ple-04-08": {
  "id": "ple-04-08",
  "sourceId": "ple",
  "title": "ประเมินประวัติวัคซีนก่อนให้บริการ",
  "pages": "73, 79",
  "topic": "โรคติดเชื้อ",
  "skill": "คัดกรองประวัติและความพร้อมรับวัคซีน",
  "sourceUnit": "บท 4 โรคติดเชื้อ · ข้อ 12–16 และ 29–32",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "กรมควบคุมโรค · กำหนดการให้วัคซีนตามแผนงานสร้างเสริมภูมิคุ้มกันโรค พ.ศ. 2569",
    "url": "https://ddc.moph.go.th/iag/publishinfodetail.php?publish=17937",
    "locator": "กรมควบคุมโรค กำหนดการให้วัคซีนตามแผนงานสร้างเสริมภูมิคุ้มกันโรค พ.ศ. 2569 ตารางรายอายุ"
   },
   {
    "title": "CDC · Vaccine Administration Before Giving Vaccine",
    "url": "https://www.cdc.gov/vaccines/hcp/administration/before.html",
    "locator": "Assess needed vaccines และ Screen for contraindications and precautions การตรวจประวัติจากสมุดและหน่วยบริการ"
   }
  ],
  "key": "ple-04-08",
  "prompt": "ผู้รับบริการจำวัคซีนที่ฉีดครั้งก่อนไม่ได้ มีข้อมูลในสมุดเพียงบางหน้า ต้องยืนยันอะไร",
  "options": [
   {
    "text": "เริ่มฉีดทุกชนิดใหม่ทั้งหมดโดยไม่ค้นประวัติ",
    "rationale": "เข็มที่มีหลักฐานอาจนับต่อในแผนเก็บตก ลดการให้ซ้ำโดยไม่จำเป็น"
   },
   {
    "text": "ขอหลักฐานชื่อและวันที่ฉีด เทียบข้อควรระวัง และตรวจตารางไทยฉบับปัจจุบัน",
    "rationale": "ค้นสมุดวัคซีนและข้อมูลจากหน่วยบริการ ประเมินข้อห้ามและข้อควรระวัง แล้วทำแผนเก็บตกของไทยเมื่อยังยืนยันบางเข็มไม่ได้"
   },
   {
    "text": "ถือว่าผู้รับบริการได้รับครบเพราะจำได้ว่าไปฉีดหลายครั้ง",
    "rationale": "ไม่ทราบชนิดและช่วงห่าง จึงยังประเมินความครบถ้วนรายวัคซีนไม่ได้"
   },
   {
    "text": "งดวัคซีนทั้งหมดถาวรเมื่อหาเอกสารไม่ครบ",
    "rationale": "ผู้รับบริการยังควรได้รับการประเมินวัคซีนที่จำเป็นและแผนเก็บตก"
   }
  ],
  "correct": 1,
  "clinicalNote": "ค้นสมุดวัคซีนและข้อมูลจากหน่วยบริการ ประเมินข้อห้ามและข้อควรระวัง แล้วทำแผนเก็บตกของไทยเมื่อยังยืนยันบางเข็มไม่ได้",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-04-09": {
  "id": "ple-04-09",
  "sourceId": "ple",
  "title": "ภาพตำแหน่งบนโครงสร้างยาต้านจุลชีพ",
  "pages": "82–85",
  "topic": "โรคติดเชื้อ",
  "skill": "ตรวจสอบภาพและหลักฐาน",
  "sourceUnit": "บท 4 โรคติดเชื้อ · ข้อ 42–50 · PDF หน้า 82–85",
  "status": "needs-review",
  "verification": "needs-review",
  "refs": [
   {
    "title": "NIH PubChem · Search by Chemical Structure or Formula",
    "url": "https://pubchem.ncbi.nlm.nih.gov/docs/structure-search",
    "locator": "Starting Points · Identity search using a chemical structure; ใช้เทียบเอกลักษณ์โครงสร้างภายหลังจัดทำภาพใหม่"
   }
  ],
  "key": "ple-04-09",
  "prompt": "ในการออกแบบข้อทบทวนยาต้านจุลชีพใหม่ ผู้ตรวจต้องจับคู่ตำแหน่งใดกับคุณสมบัติที่โจทย์ใหม่ต้องการวัด?",
  "options": [
   {
    "text": "ตรวจสัญลักษณ์ของแต่ละตำแหน่ง",
    "rationale": "จุดทวนสอบสำหรับอาจารย์ผู้ออกข้อใหม่ เพื่อลดความคลาดเคลื่อนเมื่อวางคำถามเทียบกับภาพ"
   },
   {
    "text": "ยืนยันว่าเคสใหม่ใช้ข้อมูลตำแหน่งชุดเดียวกัน",
    "rationale": "จุดทวนสอบก่อนใช้จริง เพื่อยืนยันความชัดเจนของสื่อและความเป็นคำตอบเดียวในโจทย์ใหม่"
   },
   {
    "text": "ทวนตำแหน่งที่ลูกศรชี้",
    "rationale": "จุดทวนสอบสำหรับอาจารย์ผู้ออกข้อใหม่ เพื่อระบุว่าผู้เรียนต้องสังเกตลักษณะใด"
   },
   {
    "text": "ติดตามตัวเลือกที่ต่อหน้าถัดไป",
    "rationale": "จุดทวนสอบสำหรับผู้ตรวจอิสระ เพื่อตรวจว่าข้อมูลของข้อหนึ่งไม่ถูกนำมาโยงกับอีกข้อ"
   }
  ],
  "correct": null,
  "clinicalNote": "ต้นฉบับมีลูกศรชี้ตำแหน่ง และตัวเลือกท้ายชุดต่อข้ามหน้า 84–85 ต้องยืนยันตำแหน่งอ้างอิงแยกจากการตั้งตัวเลือกของกรณีใหม่",
  "issues": [
   "ตรวจเอกสารต้นฉบับจากภาพจริงแล้ว ภาพอ่านได้",
   "รอภาพใหม่ที่มีสิทธิ์ใช้และการตรวจจับคู่โจทย์กับตัวเลือกโดยอาจารย์อิสระก่อนกำหนดเฉลย",
   "ไม่คัดลอกภาพ ตัวอักษรเฉลย หรือหมายเหตุเขียนมือจากต้นฉบับ"
  ],
  "independentApproval": false
 },
 "ple-05-01": {
  "id": "ple-05-01",
  "sourceId": "ple",
  "title": "เริ่มยาเมตฟอร์มิน",
  "pages": "92",
  "topic": "ต่อมไร้ท่อ",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 5 ต่อมไร้ท่อ · ข้อ 2",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG5 · Medicines optimisation",
    "url": "https://www.nice.org.uk/guidance/ng5/chapter/recommendations",
    "locator": "NG5 หมวด 1.3 Medicines reconciliation การทำรายการยาที่ถูกต้องและตรวจเทียบข้อมูลหลายแหล่ง"
   }
  ],
  "key": "ple-05-01",
  "prompt": "ทีมกำลังจะเริ่ม metformin แต่ผู้ป่วยมียาเบาหวานทั้งยาเดี่ยวและยาผสมจากคลินิกเดิม ขั้นตอนใดช่วยป้องกันการได้รับ metformin ซ้ำ",
  "options": [
   {
    "text": "ทิ้งกล่องยาผสมไว้แล้วทวนเฉพาะยาเดี่ยว",
    "rationale": "ยาเม็ดผสมอาจมี metformin ทำให้คำนวณขนาดรวมต่ำกว่าจริง"
   },
   {
    "text": "ใช้เลขจำนวนเม็ดในแผงเป็นตัวบอกขนาด",
    "rationale": "จำนวนเม็ดที่บรรจุไม่บอกตัวยา ความแรง หรือรูปแบบการปลดปล่อยยา"
   },
   {
    "text": "เปรียบเทียบชื่อสามัญ ขนาด และฉลากของแต่ละรายการกับประวัติการรับยา",
    "rationale": "metformin อาจอยู่ทั้งในยาเดี่ยวและยาเม็ดผสม การเทียบชื่อสามัญ ความแรง รูปแบบออกฤทธิ์ และวิธีใช้ทีละผลิตภัณฑ์ช่วยพบยาเดียวกันที่ซ้ำซ้อน"
   },
   {
    "text": "นับว่ามีกี่ยี่ห้อแล้วให้กินยี่ห้อละหนึ่งเม็ด",
    "rationale": "คนละยี่ห้ออาจมี metformin หรือความแรงเดียวกัน"
   }
  ],
  "correct": 2,
  "clinicalNote": "metformin อาจอยู่ทั้งในยาเดี่ยวและยาเม็ดผสม การเทียบชื่อสามัญ ความแรง รูปแบบออกฤทธิ์ และวิธีใช้ทีละผลิตภัณฑ์ช่วยพบยาเดียวกันที่ซ้ำซ้อน",
  "issues": [],
  "independentApproval": false
 },
 "ple-05-02": {
  "id": "ple-05-02",
  "sourceId": "ple",
  "title": "ยารักษาเบาหวานกับยาใหม่",
  "pages": "92–93",
  "topic": "ต่อมไร้ท่อ",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 5 ต่อมไร้ท่อ · ข้อ 3",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Low Blood Glucose (Hypoglycemia) - NIDDK",
    "url": "https://www.niddk.nih.gov/health-information/diabetes/overview/preventing-problems/low-blood-glucose-hypoglycemia?dkrd=www2.niddk.nih.gov",
    "locator": "NIDDK Low Blood Glucose หัวข้อ How do I treat low blood glucose และ How should other people treat me if I have severe hypoglycemia"
   }
  ],
  "key": "ple-05-02",
  "prompt": "ผู้ใช้ยาลดน้ำตาลเพิ่งเริ่มยาอีกชนิดและมีอาการเหงื่อออกมือสั่น ควรทำอย่างไร",
  "options": [
   {
    "text": "ประเมินความรู้สึกตัว การกลืน และน้ำตาลปลายนิ้วทันที พร้อมแก้ภาวะน้ำตาลต่ำตามความรุนแรง",
    "rationale": "ต้องประเมินการกลืนและการรู้สึกตัวทันที ถ้ากลืนได้และน้ำตาลต่ำให้คาร์โบไฮเดรตออกฤทธิ์เร็วและตรวจซ้ำ ถ้ากลืนไม่ได้หรือซึมห้ามป้อนอาหารทางปากและต้องช่วยฉุกเฉิน"
   },
   {
    "text": "ให้ดื่มน้ำหวานทันทีแม้ซึมและกลืนไม่ได้",
    "rationale": "การป้อนทางปากเมื่อกลืนไม่ปลอดภัยเสี่ยงสำลัก"
   },
   {
    "text": "รอตรวจ HbA1c ก่อนช่วยเหลือ",
    "rationale": "HbA1c สะท้อนระดับเฉลี่ยย้อนหลัง ไม่บอกระดับน้ำตาลขณะเกิดอาการ"
   },
   {
    "text": "ซักรายชื่อยาจนครบทุกตัวก่อนประเมินผู้ป่วย",
    "rationale": "การหาสาเหตุจากยามีความสำคัญหลังเริ่มประเมินและแก้ภาวะเฉียบพลัน"
   }
  ],
  "correct": 0,
  "clinicalNote": "ต้องประเมินการกลืนและการรู้สึกตัวทันที ถ้ากลืนได้และน้ำตาลต่ำให้คาร์โบไฮเดรตออกฤทธิ์เร็วและตรวจซ้ำ ถ้ากลืนไม่ได้หรือซึมห้ามป้อนอาหารทางปากและต้องช่วยฉุกเฉิน",
  "issues": [],
  "independentApproval": false
 },
 "ple-05-03": {
  "id": "ple-05-03",
  "sourceId": "ple",
  "title": "เป้าหมายเบาหวานเฉพาะบุคคล",
  "pages": "93",
  "topic": "ต่อมไร้ท่อ",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 5 ต่อมไร้ท่อ · ข้อ 4–5",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Blood glucose management | Type 2 diabetes in adults: management  | Guidance | NICE",
    "url": "https://www.nice.org.uk/guidance/ng28/chapter/Blood-glucose-management",
    "locator": "NG28 Blood glucose management หัวข้อ HbA1c targets การตกลงเป้าหมายและการผ่อนเป้าหมายในผู้ที่เสี่ยงภาวะน้ำตาลต่ำ"
   }
  ],
  "key": "ple-05-03",
  "prompt": "ผู้สูงวัยมีน้ำตาลต่ำซ้ำระหว่างรักษาเบาหวาน เป้าหมายที่เคยบันทึกไว้ควรใช้ต่ออย่างไร",
  "options": [
   {
    "text": "ใช้เป้าหมายเดียวกับผู้ใหญ่วัยหนุ่มสาวทุกราย",
    "rationale": "อายุ ภาวะเปราะบาง โรคร่วมและความเสี่ยงจากการรักษาแตกต่างกัน"
   },
   {
    "text": "เพิ่มยาจน HbA1c ต่ำที่สุดเท่าที่ทำได้",
    "rationale": "เป้าหมายเข้มเกินไปอาจทำให้ภาวะน้ำตาลต่ำเกิดซ้ำ"
   },
   {
    "text": "หยุดยาเบาหวานทุกตัวถาวรทันที",
    "rationale": "ต้องทบทวนว่ายาใดเพิ่มความเสี่ยงและกำหนดแผนร่วมกับผู้ป่วย"
   },
   {
    "text": "ให้ทีมทบทวนเป้าหมายร่วมกับผู้ป่วยโดยคำนึงถึงภาวะน้ำตาลต่ำและภาระการรักษา",
    "rationale": "การเกิดน้ำตาลต่ำซ้ำเพิ่มความเสี่ยงบาดเจ็บและหกล้ม ควรทบทวนประโยชน์ระยะยาวเทียบกับอันตรายในชีวิตประจำวัน รวมถึงชนิดยา ภาวะร่วมและความต้องการของผู้ป่วย"
   }
  ],
  "correct": 3,
  "clinicalNote": "การเกิดน้ำตาลต่ำซ้ำเพิ่มความเสี่ยงบาดเจ็บและหกล้ม ควรทบทวนประโยชน์ระยะยาวเทียบกับอันตรายในชีวิตประจำวัน รวมถึงชนิดยา ภาวะร่วมและความต้องการของผู้ป่วย",
  "issues": [],
  "independentApproval": false
 },
 "ple-05-04": {
  "id": "ple-05-04",
  "sourceId": "ple",
  "title": "ระบุยาจากข้อมูลไม่ครบ",
  "pages": "93–94",
  "topic": "ต่อมไร้ท่อ",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 5 ต่อมไร้ท่อ · ข้อ 6–7",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG5 · Medicines optimisation",
    "url": "https://www.nice.org.uk/guidance/ng5/chapter/recommendations",
    "locator": "NG5 หมวด 1.2 Communication systems และ 1.3 Medicines reconciliation การระบุชื่อ ขนาด รูปแบบ ความถี่จากแหล่งยืนยัน"
   }
  ],
  "key": "ple-05-04",
  "prompt": "ผู้มารับยาเบาหวานครั้งแรกจำได้เพียงสีของเม็ดยา ควรตรวจสอบจากอะไร",
  "options": [
   {
    "text": "ขอฉลากหรือรายการยาที่ตรวจสอบได้ก่อนอธิบายขนาดและกลไก",
    "rationale": "สีและรูปร่างซ้ำกันได้หลายยา ต้องตรวจฉลากต้นฉบับ แผงที่ระบุชื่อ หรือข้อมูลการจ่ายยาก่อนให้คำแนะนำเฉพาะตัวยา"
   },
   {
    "text": "เทียบกับรูปเม็ดจากอินเทอร์เน็ตแล้วระบุชื่อแน่นอน",
    "rationale": "ภาพที่สีคล้ายกันไม่ยืนยันชื่อสามัญและความแรง"
   },
   {
    "text": "ให้ใช้ขนาดเดียวกับคนรู้จักที่มียาสีคล้ายกัน",
    "rationale": "การเดาตัวยาและขนาดเสี่ยงทั้งได้รับยาเกินหรือรักษาไม่พอ"
   },
   {
    "text": "ถือว่ายาเบาหวานเม็ดแรกต้องเป็น metformin",
    "rationale": "ลำดับการรักษาขึ้นกับผู้ป่วย รูปร่างเม็ดยาไม่ยืนยันว่าตรงตามสมมติฐาน"
   }
  ],
  "correct": 0,
  "clinicalNote": "สีและรูปร่างซ้ำกันได้หลายยา ต้องตรวจฉลากต้นฉบับ แผงที่ระบุชื่อ หรือข้อมูลการจ่ายยาก่อนให้คำแนะนำเฉพาะตัวยา",
  "issues": [],
  "independentApproval": false
 },
 "ple-05-05": {
  "id": "ple-05-05",
  "sourceId": "ple",
  "title": "ภาวะไตกับการปรับยาเบาหวาน",
  "pages": "94–95",
  "topic": "ต่อมไร้ท่อ",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 5 ต่อมไร้ท่อ · ข้อ 8–10",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "DailyMed · Metformin hydrochloride extended-release tablets",
    "url": "https://www.dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?audience=professional&setid=9eebed09-2562-4d21-b3b3-c06562fe3f99",
    "locator": "Metformin hydrochloride extended-release tablets ฉลากยา หัวข้อ 2.3 Recommendations for Use in Renal Impairment"
   }
  ],
  "key": "ple-05-05",
  "prompt": "ก่อนเริ่ม metformin ชนิดออกฤทธิ์นานในผู้ใหญ่ที่มีประวัติไตทำงานลดลง แต่ไม่มีผลไตที่ใช้ประเมินปัจจุบัน ควรขอข้อมูลใดก่อน",
  "options": [
   {
    "text": "ใช้ผลน้ำตาลหลังอาหารแทน eGFR",
    "rationale": "ผลน้ำตาลใช้ประเมินการควบคุมโรคแต่ไม่บอกความเหมาะสมด้านการขับยา"
   },
   {
    "text": "ตรวจค่า eGFR ที่เป็นปัจจุบันร่วมกับแนวโน้มและภาวะเจ็บป่วยก่อนพิจารณาว่าเริ่มยาได้หรือไม่",
    "rationale": "ฉลากกำหนดให้ประเมิน eGFR ก่อนเริ่มและติดตามระหว่างใช้ metformin การตัดสินใจเริ่มหรือใช้ต่อขึ้นกับ eGFR และสถานการณ์ทางคลินิก"
   },
   {
    "text": "ใช้อายุเพียงอย่างเดียวแทนการประเมินการทำงานของไต",
    "rationale": "ผู้มีอายุใกล้กันอาจมี eGFR ต่างกันมาก"
   },
   {
    "text": "เพิ่มขนาดทันทีถ้าไม่มีอาการบวม",
    "rationale": "การทำงานของไตอาจลดลงได้แม้ไม่บวม"
   }
  ],
  "correct": 1,
  "clinicalNote": "ฉลากกำหนดให้ประเมิน eGFR ก่อนเริ่มและติดตามระหว่างใช้ metformin การตัดสินใจเริ่มหรือใช้ต่อขึ้นกับ eGFR และสถานการณ์ทางคลินิก",
  "issues": [],
  "independentApproval": false
 },
 "ple-05-06": {
  "id": "ple-05-06",
  "sourceId": "ple",
  "title": "ยาหัวใจและยาเบาหวานหลังจำหน่าย",
  "pages": "96",
  "topic": "ต่อมไร้ท่อ",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 5 ต่อมไร้ท่อ · ข้อ 11–12",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG5 · Medicines optimisation",
    "url": "https://www.nice.org.uk/guidance/ng5/chapter/recommendations",
    "locator": "NG5 หมวด 1.2 Communication systems for when patients move between care settings และ 1.3 ตรวจสอบรายการยาหลังเปลี่ยนสถานพยาบาล"
   }
  ],
  "key": "ple-05-06",
  "prompt": "ผู้ป่วยมาทบทวนยาหลังจำหน่ายโดยไม่มีอาการเฉียบพลัน ฉลากยาเบาหวานและยาหัวใจระบุเวลาใช้ต่างจากใบสรุป ควรทำอย่างไรก่อนจัดตารางยา",
  "options": [
   {
    "text": "ให้ผู้ป่วยเลือกเวลาที่สะดวกเองสำหรับยาทุกชนิด",
    "rationale": "เวลาที่กำหนดบางรายการสัมพันธ์กับมื้ออาหาร ความเสี่ยงน้ำตาลต่ำ หรือข้อบ่งใช้อื่น"
   },
   {
    "text": "เทียบคำสั่งล่าสุดกับการใช้จริงและประสานแก้ข้อขัดแย้งก่อนทำตารางยา",
    "rationale": "ตรวจเอกสารวันที่ล่าสุด ซักวิธีที่ใช้จริง แล้วประสานผู้สั่งแก้ข้อขัดแย้ง จึงจัดทำรายการเดียวที่ผู้ป่วยเข้าใจได้"
   },
   {
    "text": "รวมยาทุกเวลาจากฉลากและใบสรุปเข้าด้วยกัน",
    "rationale": "อาจเกิดการรับประทานซ้ำก่อนทราบว่ายามีการเปลี่ยนเวลา"
   },
   {
    "text": "เลือกฉลากที่มีจำนวนเม็ดยาเหลือมากที่สุด",
    "rationale": "ปริมาณยาคงเหลือไม่บอกว่าคำสั่งใดเป็นปัจจุบัน"
   }
  ],
  "correct": 1,
  "clinicalNote": "ตรวจเอกสารวันที่ล่าสุด ซักวิธีที่ใช้จริง แล้วประสานผู้สั่งแก้ข้อขัดแย้ง จึงจัดทำรายการเดียวที่ผู้ป่วยเข้าใจได้",
  "issues": [],
  "independentApproval": false
 },
 "ple-05-07": {
  "id": "ple-05-07",
  "sourceId": "ple",
  "title": "ทบทวนก่อนเพิ่มยาลดน้ำตาล",
  "pages": "96–97",
  "topic": "ต่อมไร้ท่อ",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 5 ต่อมไร้ท่อ · ข้อ 13–14",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG28 · Reviewing medicines",
    "url": "https://www.nice.org.uk/guidance/NG28/chapter/reviewing-medicines",
    "locator": "NG28 Reviewing medicines หัวข้อ At each medication review การทบทวนความสม่ำเสมอ ผลข้างเคียง และปัญหาในการใช้ยา"
   }
  ],
  "key": "ple-05-07",
  "prompt": "ผู้ใช้ยาหลายชนิดยังมี HbA1c สูง แต่รับประทานยาบางเวลาไม่ได้เพราะทำงานเป็นกะ ควรทำอะไร",
  "options": [
   {
    "text": "ให้กินสองเท่าในวันหยุดเพื่อชดเชยทุกมื้อที่พลาด",
    "rationale": "การชดเชยรวมกันอาจทำให้เกิดอาการไม่พึงประสงค์หรือน้ำตาลต่ำ"
   },
   {
    "text": "ทบทวนอุปสรรคการใช้ยาและเป้าหมายเฉพาะบุคคลก่อนเปลี่ยนแผน",
    "rationale": "การทำงานกะเปลี่ยนเวลารับประทานอาหารและยาจริง การออกแบบแผนที่ทำได้กับผู้ป่วยช่วยแยกปัญหาการใช้ยาจากการที่ยาเดิมให้ผลไม่พอ"
   },
   {
    "text": "เพิ่มขนาดยาทันทีโดยใช้ HbA1c เพียงค่าเดียว",
    "rationale": "หากสาเหตุเป็นเวลาที่ใช้ยาไม่ได้ การเพิ่มขนาดอาจเพิ่มความเสี่ยงเมื่อกลับมาใช้สม่ำเสมอ"
   },
   {
    "text": "ตัดสินว่าไม่ร่วมมือและจ่ายยาเดิมโดยไม่พูดคุยเรื่องกะ",
    "rationale": "อุปสรรคด้านเวลาอาจแก้ด้วยการปรับแผนร่วมกัน"
   }
  ],
  "correct": 1,
  "clinicalNote": "การทำงานกะเปลี่ยนเวลารับประทานอาหารและยาจริง การออกแบบแผนที่ทำได้กับผู้ป่วยช่วยแยกปัญหาการใช้ยาจากการที่ยาเดิมให้ผลไม่พอ",
  "issues": [],
  "independentApproval": false
 },
 "ple-05-08": {
  "id": "ple-05-08",
  "sourceId": "ple",
  "title": "เบาหวานกับโรคร่วม",
  "pages": "96–97",
  "topic": "ต่อมไร้ท่อ",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 5 ต่อมไร้ท่อ · ข้อ 15–16",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG28 · Reviewing medicines",
    "url": "https://www.nice.org.uk/guidance/NG28/chapter/reviewing-medicines",
    "locator": "NG28 Reviewing medicines หัวข้อ Medication review การเลือกแผนตามความต้องการ ประวัติการรักษา และโรคร่วม"
   }
  ],
  "key": "ple-05-08",
  "prompt": "ผู้ป่วยเบาหวานต้องการเลือกยาด้วยตัวเองจากผลตรวจครั้งเดียว ควรใช้ข้อมูลใดประกอบ",
  "options": [
   {
    "text": "เลือกยาที่ลด HbA1c ได้มากที่สุดโดยไม่ถามโรคไต",
    "rationale": "การทำงานของไตมีผลต่อความปลอดภัยและประโยชน์ของยาบางกลุ่ม"
   },
   {
    "text": "ใช้ค่าน้ำตาลหลังอาหารเพียงครั้งเดียวเลือกยาตลอดชีวิต",
    "rationale": "อาหารและเหตุการณ์เฉพาะวันมีผลต่อค่าน้ำตาล และโรคร่วมมีผลต่อการเลือกยา"
   },
   {
    "text": "ทบทวนผลตรวจต่อเนื่อง ภาวะร่วม ยาที่ใช้ และความเสี่ยงน้ำตาลต่ำ",
    "rationale": "การเลือกยาเบาหวานขึ้นกับทั้งผลติดตาม โรคไตหรือโรคหัวใจ ความเสี่ยงน้ำตาลต่ำ และสิ่งที่ผู้ป่วยให้ความสำคัญ ต้องตรวจบริบทก่อนเปรียบเทียบทางเลือก"
   },
   {
    "text": "เลือกตามยาของบุคคลในครอบครัวที่ผลตรวจคล้ายกัน",
    "rationale": "ผลตรวจคล้ายกันไม่ได้แปลว่ามีโรคร่วม ความเสี่ยง และเป้าหมายตรงกัน"
   }
  ],
  "correct": 2,
  "clinicalNote": "การเลือกยาเบาหวานขึ้นกับทั้งผลติดตาม โรคไตหรือโรคหัวใจ ความเสี่ยงน้ำตาลต่ำ และสิ่งที่ผู้ป่วยให้ความสำคัญ ต้องตรวจบริบทก่อนเปรียบเทียบทางเลือก",
  "issues": [],
  "independentApproval": false
 },
 "ple-05-09": {
  "id": "ple-05-09",
  "sourceId": "ple",
  "title": "ไทรอยด์เป็นพิษในครรภ์",
  "pages": "97–99",
  "topic": "ต่อมไร้ท่อ",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 5 ต่อมไร้ท่อ · ข้อ 17–24",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Hyperthyroidism in Pregnancy  | American Thyroid Association",
    "url": "https://www.thyroid.org/hyperthyroidism-in-pregnancy/",
    "locator": "American Thyroid Association, Hyperthyroidism in Pregnancy หัวข้อ How should hyperthyroidism be treated during pregnancy?"
   }
  ],
  "key": "ple-05-09",
  "prompt": "ผู้รับการรักษาไทรอยด์เป็นพิษพบว่าตั้งครรภ์และคิดจะหยุดยาเอง ควรทำอย่างไร",
  "options": [
   {
    "text": "หยุดยาเองทันทีตลอดครรภ์เพื่อหลีกเลี่ยงผลต่อทารก",
    "rationale": "โรคที่ควบคุมไม่ได้มีความเสี่ยงต่อมารดาและทารกเช่นกัน"
   },
   {
    "text": "ให้ติดต่อทีมรักษาทันทีเพื่อทบทวนระยะครรภ์ ชนิดยา และแผนติดตาม",
    "rationale": "ทั้งภาวะไทรอยด์เป็นพิษที่ควบคุมไม่ได้และยาต้านไทรอยด์อาจมีผลต่อครรภ์ ต้องให้ทีมทบทวนชนิดยา ระยะครรภ์ และผลตรวจโดยเร็ว"
   },
   {
    "text": "เปลี่ยนเป็นไอโอดีนกัมมันตรังสีเพราะรับเพียงครั้งเดียว",
    "rationale": "ไอโอดีนกัมมันตรังสีมีข้อห้ามใช้ระหว่างตั้งครรภ์"
   },
   {
    "text": "ใช้ขนาดยาเดิมต่อไปโดยไม่แจ้งการตั้งครรภ์จนใกล้คลอด",
    "rationale": "การเลือกยาและติดตามฮอร์โมนต้องปรับให้เหมาะกับระยะครรภ์"
   }
  ],
  "correct": 1,
  "clinicalNote": "ทั้งภาวะไทรอยด์เป็นพิษที่ควบคุมไม่ได้และยาต้านไทรอยด์อาจมีผลต่อครรภ์ ต้องให้ทีมทบทวนชนิดยา ระยะครรภ์ และผลตรวจโดยเร็ว",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-05-10": {
  "id": "ple-05-10",
  "sourceId": "ple",
  "title": "ทบทวนยาทดแทนไทรอยด์",
  "pages": "100–101",
  "topic": "ต่อมไร้ท่อ",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 5 ต่อมไร้ท่อ · ข้อ 25–32",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "DailyMed · SYNTHROID (levothyroxine sodium), prescribing information",
    "url": "https://www.dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=b9aea421-ae9b-439a-90a3-07a0a50e835d&type=display",
    "locator": "SYNTHROID prescribing information หัวข้อ 2.1 General Administration Information และ 7.1 Drugs Known to Affect Thyroid Hormone Pharmacokinetics ตาราง calcium carbonate และ ferrous sulfate"
   }
  ],
  "key": "ple-05-10",
  "prompt": "ผู้ใช้ levothyroxine มีค่า TSH แปรปรวนหลังเริ่มวิตามินรวมและผลิตภัณฑ์แคลเซียม ควรซักข้อมูลใดก่อนหารือการปรับขนาดยา",
  "options": [
   {
    "text": "เพิ่มขนาด levothyroxine ทุกครั้งที่ TSH แปรปรวนทันที",
    "rationale": "การดูดซึมอาจเปลี่ยนจากการใช้ผลิตภัณฑ์เสริม การแก้ปฏิกิริยาอาจเปลี่ยนความต้องการยา"
   },
   {
    "text": "ตรวจเฉพาะยี่ห้อเครื่องดื่มและไม่ดูฉลากผลิตภัณฑ์เสริม",
    "rationale": "ชื่อสารและเวลาที่ใช้ โดยเฉพาะเหล็กและแคลเซียม เป็นข้อมูลสำคัญ"
   },
   {
    "text": "ให้กิน levothyroxine พร้อมแคลเซียมเพื่อช่วยดูดซึม",
    "rationale": "แคลเซียมอาจลดการดูดซึม levothyroxine"
   },
   {
    "text": "ขอรายชื่อผลิตภัณฑ์ ขนาด และเวลาที่ใช้จริงก่อนหารือการปรับยา",
    "rationale": "เหล็กและแคลเซียมอาจลดการดูดซึม levothyroxine เมื่อกินใกล้กัน ฉลาก SYNTHROID ให้แยกอย่างน้อย 4 ชั่วโมง การถามเวลาที่ใช้จริงช่วยหลีกเลี่ยงการเพิ่มขนาดโดยไม่จำเป็น"
   }
  ],
  "correct": 3,
  "clinicalNote": "เหล็กและแคลเซียมอาจลดการดูดซึม levothyroxine เมื่อกินใกล้กัน ฉลาก SYNTHROID ให้แยกอย่างน้อย 4 ชั่วโมง การถามเวลาที่ใช้จริงช่วยหลีกเลี่ยงการเพิ่มขนาดโดยไม่จำเป็น",
  "issues": [],
  "independentApproval": false
 },
 "ple-05-11": {
  "id": "ple-05-11",
  "sourceId": "ple",
  "title": "ประเมินผลิตภัณฑ์ควบคุมน้ำหนัก",
  "pages": "102–104",
  "topic": "ต่อมไร้ท่อ",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 5 ต่อมไร้ท่อ · ข้อ 33–40",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "US FDA · Weight Loss Product Notifications",
    "url": "https://www.fda.gov/drugs/medication-health-fraud-notifications/weight-loss-product-notifications",
    "locator": "FDA Weight Loss Product Notifications บทนำและรายชื่อผลิตภัณฑ์ที่ตรวจพบส่วนประกอบยาแอบแฝง"
   }
  ],
  "key": "ple-05-11",
  "prompt": "ผู้มีโรคร่วมขอนำยาควบคุมน้ำหนักที่ซื้อออนไลน์มาใช้ร่วมกับยาประจำ แต่ฉลากอ่านไม่ชัด ควรทำอย่างไร",
  "options": [
   {
    "text": "แนะนำให้งดเริ่มผลิตภัณฑ์ที่ระบุไม่ได้ ตรวจฉลากและข้อมูลเตือนภัย และทบทวนยาประจำก่อนพิจารณาทางเลือก",
    "rationale": "ผลิตภัณฑ์ที่ระบุส่วนประกอบไม่ได้ไม่ควรเริ่มใช้ ผลิตภัณฑ์ลดน้ำหนักบางชนิดมีสารยาแอบแฝงและการไม่อยู่ในรายชื่อเตือนไม่ยืนยันความปลอดภัย"
   },
   {
    "text": "เริ่มจากครึ่งเม็ดเพื่อทดสอบความปลอดภัย",
    "rationale": "ลดปริมาณโดยเดาไม่ได้ระบุว่าสารใดอยู่ในผลิตภัณฑ์หรือมีข้อห้ามใด"
   },
   {
    "text": "ค้นไม่พบชื่อในหน้าเตือนภัยแล้วอนุญาตให้ใช้ทันที",
    "rationale": "รายชื่อแจ้งเตือนไม่ครอบคลุมผลิตภัณฑ์ทุกชนิดในท้องตลาด"
   },
   {
    "text": "ถือว่าปลอดภัยถ้าผู้ขายระบุว่าเป็นธรรมชาติ",
    "rationale": "คำโฆษณาไม่ยืนยันความบริสุทธิ์หรือการไม่มีสารยาแอบแฝง"
   }
  ],
  "correct": 0,
  "clinicalNote": "ผลิตภัณฑ์ที่ระบุส่วนประกอบไม่ได้ไม่ควรเริ่มใช้ ผลิตภัณฑ์ลดน้ำหนักบางชนิดมีสารยาแอบแฝงและการไม่อยู่ในรายชื่อเตือนไม่ยืนยันความปลอดภัย",
  "issues": [],
  "independentApproval": false
 },
 "ple-05-12": {
  "id": "ple-05-12",
  "sourceId": "ple",
  "title": "ภาพโครงสร้างยาเบาหวานคนละชุด",
  "pages": "92–95",
  "topic": "ต่อมไร้ท่อ",
  "skill": "ตรวจสอบภาพและหลักฐาน",
  "sourceUnit": "บท 5 ต่อมไร้ท่อ · ข้อ 1, 6–10 · PDF หน้า 92–95",
  "status": "needs-review",
  "verification": "needs-review",
  "refs": [
   {
    "title": "NIH PubChem · Search by Chemical Structure or Formula",
    "url": "https://pubchem.ncbi.nlm.nih.gov/docs/structure-search",
    "locator": "Starting Points · Identity search using a chemical structure; ใช้เทียบเอกลักษณ์โครงสร้างภายหลังจัดทำภาพใหม่"
   }
  ],
  "key": "ple-05-12",
  "prompt": "ก่อนสร้างโจทย์จำแนกยาลดน้ำตาลใหม่ ผู้ตรวจจะจัดชุดภาพอย่างไรเพื่อหลีกเลี่ยงการนำตัวเลือกจากคนละข้อมาใช้ร่วมกัน?",
  "options": [
   {
    "text": "แยกชุดภาพหน้า 95",
    "rationale": "จุดทวนสอบสำหรับผู้ตรวจอิสระ เพื่อตรวจว่าข้อมูลของข้อหนึ่งไม่ถูกนำมาโยงกับอีกข้อ"
   },
   {
    "text": "จับคู่สถานการณ์หน้า 93 กับภาพหน้า 94",
    "rationale": "จุดทวนสอบสำหรับอาจารย์ผู้ออกข้อใหม่ เพื่อลดความคลาดเคลื่อนเมื่อวางคำถามเทียบกับภาพ"
   },
   {
    "text": "จำแนกภาพหน้า 92",
    "rationale": "จุดทวนสอบสำหรับอาจารย์ผู้ออกข้อใหม่ เพื่อระบุว่าผู้เรียนต้องสังเกตลักษณะใด"
   },
   {
    "text": "ทวนชื่อสามัญกับภาพที่จะใช้จริง",
    "rationale": "จุดทวนสอบก่อนใช้จริง เพื่อยืนยันความชัดเจนของสื่อและความเป็นคำตอบเดียวในโจทย์ใหม่"
   }
  ],
  "correct": null,
  "clinicalNote": "หน้า 92 มีภาพพร้อมรอยวง หน้า 94 เป็นตัวเลือกที่ต่อจากหน้า 93 และหน้า 95 เป็นอีกข้อ รอยเขียนมือไม่ยืนยันการจำแนกยาหรือกุญแจคำตอบของแบบฝึกใหม่",
  "issues": [
   "ตรวจเอกสารต้นฉบับจากภาพจริงแล้ว ภาพอ่านได้",
   "รอภาพใหม่ที่มีสิทธิ์ใช้และการตรวจจับคู่โจทย์กับตัวเลือกโดยอาจารย์อิสระก่อนกำหนดเฉลย",
   "ไม่คัดลอกภาพ ตัวอักษรเฉลย หรือหมายเหตุเขียนมือจากต้นฉบับ"
  ],
  "independentApproval": false
 },
 "ple-05-13": {
  "id": "ple-05-13",
  "sourceId": "ple",
  "title": "แปลผลต่อมไทรอยด์จากข้อมูลไม่ครบ",
  "pages": "101",
  "topic": "ต่อมไร้ท่อ",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 5 ต่อมไร้ท่อ · ข้อ 29–32",
  "status": "needs-review",
  "verification": "needs-review",
  "refs": [],
  "key": "ple-05-13",
  "prompt": "ร่างหัวข้อนี้ยังขาดข้อมูลที่ใช้แปลผลค่าไทรอยด์ในบริบทของผู้ป่วย จึงรอการกำหนดสถานการณ์และตรวจเกณฑ์การแปลผล",
  "options": [
   {
    "text": "ขอข้อมูลแล็บ หน่วย ค่าอ้างอิง และอาการก่อนสรุปภาพรวมของไทรอยด์",
    "rationale": "การเว้นกุญแจคำตอบไว้ทำให้ผู้ตรวจสอบสามารถทวนข้อมูลตั้งต้นและเอกสารเฉพาะได้ก่อนนำชุดนี้ไปใช้ให้คะแนน"
   },
   {
    "text": "เดาตามลำดับตัวเลือกในหน้าถัดไป",
    "rationale": "ตำแหน่งตัวเลือกไม่ยืนยันข้อเท็จจริงของภาพหรือข้อมูลที่หาย"
   },
   {
    "text": "ยึดรอยขีดเขียนของผู้อ่านเป็นมติวิชาการ",
    "rationale": "เครื่องหมายส่วนบุคคลไม่มีหลักฐานว่าผ่านการตรวจสอบหรือมาจากเฉลยที่ถูกต้อง"
   },
   {
    "text": "ใช้ตัวหนังสือที่ยังอ่านได้สรุปข้อมูลที่หายไป",
    "rationale": "การถอดคำไม่สมบูรณ์อาจเปลี่ยนสารหรือเงื่อนไขโจทย์"
   }
  ],
  "correct": null,
  "clinicalNote": "รอข้อมูลบริบทที่ทำให้แปลผลได้ ได้แก่ ค่าที่วัดได้ หน่วย ช่วงอ้างอิง สถานะการตั้งครรภ์หรือการรักษา และ free T4 เมื่อจำเป็น จึงยังไม่กำหนดคำตอบวินิจฉัย",
  "issues": [
   "ระงับการให้คะแนน ต้องทวนภาพ ข้อมูลตั้งต้น หรือหลักฐานเฉพาะก่อนกำหนดกุญแจคำตอบ",
   "รอข้อมูลบริบทที่ทำให้แปลผลได้ ได้แก่ ค่าที่วัดได้ หน่วย ช่วงอ้างอิง สถานะการตั้งครรภ์หรือการรักษา และ free T4 เมื่อจำเป็น จึงยังไม่กำหนดคำตอบวินิจฉัย"
  ],
  "independentApproval": false
 },
 "ple-06-01": {
  "id": "ple-06-01",
  "sourceId": "ple",
  "title": "ปวดข้อระหว่างใช้ยาหัวใจ",
  "pages": "114–115",
  "topic": "กระดูกและข้อ",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 6 กระดูกและข้อ · ข้อ 1–3",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG226 · Osteoarthritis in over 16s",
    "url": "https://www.nice.org.uk/guidance/ng226/chapter/Recommendations",
    "locator": "NICE NG226 ข้อ 1.4.4 Oral NSAIDs ปัจจัยเสี่ยงของทางเดินอาหาร ไต ตับ หัวใจ ยาที่ใช้ และโรคร่วม"
   }
  ],
  "key": "ple-06-01",
  "prompt": "ผู้มีข้อเข่าเสื่อมใช้ยารักษาโรคหัวใจหลายรายการ ต้องการซื้อ NSAID ชนิดกินเพิ่ม ทางเลือกใดช่วยประเมินความปลอดภัยก่อนใช้",
  "options": [
   {
    "text": "ดูเพียงว่าเคยใช้แล้วไม่แสบท้อง",
    "rationale": "การไม่แสบท้องไม่ได้ยืนยันว่าไม่มีความเสี่ยงเลือดออกหรือไตเสื่อม"
   },
   {
    "text": "ให้ยาป้องกันกระเพาะแล้วถือว่าปลอดภัยกับไตและหัวใจด้วย",
    "rationale": "การป้องกันทางเดินอาหารไม่ได้แก้พิษต่อไตหรือภาวะคั่งน้ำ"
   },
   {
    "text": "ตรวจรายชื่อยา โรคร่วม และความเสี่ยงที่เปลี่ยนไปก่อนเสนอทางเลือกลดปวด",
    "rationale": "ยาต้านเกล็ดเลือดหรือยาต้านการแข็งตัวเพิ่มความกังวลเรื่องเลือดออก ส่วนโรคไตหรือหัวใจล้มเหลวเปลี่ยนความเหมาะสมของ NSAID จึงต้องตรวจยาจริงก่อนแนะนำชนิดรับประทาน"
   },
   {
    "text": "เลือกยาต้านอักเสบชนิดกินสองตัวขนาดต่ำพร้อมกัน",
    "rationale": "การใช้ NSAID ซ้ำเพิ่มความเสี่ยงโดยทั่วไปไม่เพิ่มประโยชน์เท่าที่ควร"
   }
  ],
  "correct": 2,
  "clinicalNote": "ยาต้านเกล็ดเลือดหรือยาต้านการแข็งตัวเพิ่มความกังวลเรื่องเลือดออก ส่วนโรคไตหรือหัวใจล้มเหลวเปลี่ยนความเหมาะสมของ NSAID จึงต้องตรวจยาจริงก่อนแนะนำชนิดรับประทาน",
  "issues": [],
  "independentApproval": false
 },
 "ple-06-02": {
  "id": "ple-06-02",
  "sourceId": "ple",
  "title": "กระดูกหักจากการล้มในบ้าน",
  "pages": "114–116",
  "topic": "กระดูกและข้อ",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 6 กระดูกและข้อ · ข้อ 4–10",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NOGG · Clinical guideline for the prevention and treatment of osteoporosis (2024)",
    "url": "https://www.nogg.org.uk/sites/nogg/download/NOGG-Guideline-2024.pdf?v5=#page=46",
    "locator": "NOGG 2024 หมวด 9 Models of care for fracture prevention และหัวข้อ Fracture liaison services ประเมินความเสี่ยงหักซ้ำและการล้มหลัง fragility fracture"
   }
  ],
  "key": "ple-06-02",
  "prompt": "ผู้สูงวัยสะโพกหักเมื่อหกล้มระดับพื้นและรักษากระดูกหักแล้ว ประเด็นใดควรส่งต่อเพื่อติดตาม",
  "options": [
   {
    "text": "แนะนำให้อยู่นิ่งบนเตียงระยะยาวเพื่อลดโอกาสล้ม",
    "rationale": "การไม่เคลื่อนไหวทำให้กำลังกล้ามเนื้อลดลง การฟื้นฟูควรออกแบบตามสมรรถภาพ"
   },
   {
    "text": "ติดตามเฉพาะแผลผ่าตัดเพราะกระดูกถูกยึดแล้ว",
    "rationale": "การซ่อมกระดูกตำแหน่งเดิมไม่ได้แก้ความเสี่ยงกระดูกหักตำแหน่งใหม่"
   },
   {
    "text": "ประเมินความเสี่ยงกระดูกหักซ้ำ ประวัติการล้ม และยาที่อาจเพิ่มความเสี่ยง",
    "rationale": "สะโพกหักจากการล้มระดับพื้นเป็นสัญญาณความเปราะบางของกระดูก ความเสี่ยงหักซ้ำสูงในช่วงแรกหลังเหตุการณ์ ควรประสานประเมินกระดูกและป้องกันการล้มต่อเนื่อง"
   },
   {
    "text": "รอจนหักอีกครั้งจึงประเมินมวลกระดูกและความเสี่ยงล้ม",
    "rationale": "กระดูกสะโพกหักจากแรงต่ำครั้งนี้เพียงพอให้เริ่มกระบวนการป้องกันหักซ้ำ"
   }
  ],
  "correct": 2,
  "clinicalNote": "สะโพกหักจากการล้มระดับพื้นเป็นสัญญาณความเปราะบางของกระดูก ความเสี่ยงหักซ้ำสูงในช่วงแรกหลังเหตุการณ์ ควรประสานประเมินกระดูกและป้องกันการล้มต่อเนื่อง",
  "issues": [],
  "independentApproval": false
 },
 "ple-06-03": {
  "id": "ple-06-03",
  "sourceId": "ple",
  "title": "เกาต์กำเริบซ้ำ",
  "pages": "116–118",
  "topic": "กระดูกและข้อ",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 6 กระดูกและข้อ · ข้อ 11–15",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Gout: diagnosis and management",
    "url": "https://www.nice.org.uk/guidance/ng219/resources/gout-diagnosis-and-management-pdf-66143783599045#page=11",
    "locator": "NICE NG219 หมวด 1.3 Follow-up after a gout flare และ 1.5 Long-term management of gout ข้อ 1.5.1 กรณีกำเริบหลายครั้ง"
   }
  ],
  "key": "ple-06-03",
  "prompt": "ผู้มีประวัติเกาต์ซ้ำกลับมาติดตามหลังข้อหายบวม ควรนำข้อมูลใดไปหารือเรื่องการรักษาระยะยาว",
  "options": [
   {
    "text": "ใช้ระดับความปวดวันนี้เป็นเป้าหมายเดียวของการลดยูเรต",
    "rationale": "การป้องกันระยะยาวต้องติดตามยูเรตและผลทางคลินิกร่วมกัน"
   },
   {
    "text": "ทบทวนเฉพาะอาหารโดยไม่ถามโรคไตหรือยาประจำ",
    "rationale": "โรคไต ยาที่ใช้อยู่ และความถี่กำเริบมีผลต่อข้อบ่งชี้และทางเลือกรักษา"
   },
   {
    "text": "ตัดสินว่าโรคหายขาดเพราะวันนี้ข้อไม่ปวด",
    "rationale": "ช่วงระหว่างการกำเริบอาจไม่มีอาการแม้ยังเสี่ยงกำเริบซ้ำ"
   },
   {
    "text": "ประเมินความถี่การกำเริบ โรคร่วม และระดับยูเรตในการติดตาม",
    "rationale": "หลังอาการสงบเป็นจังหวะทบทวนจำนวนครั้งที่กำเริบ ค่ายูเรต ไต โรคร่วมและยาเดิม เพื่อหารือการรักษาลดยูเรตและการติดตามตามเป้าหมาย"
   }
  ],
  "correct": 3,
  "clinicalNote": "หลังอาการสงบเป็นจังหวะทบทวนจำนวนครั้งที่กำเริบ ค่ายูเรต ไต โรคร่วมและยาเดิม เพื่อหารือการรักษาลดยูเรตและการติดตามตามเป้าหมาย",
  "issues": [],
  "independentApproval": false
 },
 "ple-06-04": {
  "id": "ple-06-04",
  "sourceId": "ple",
  "title": "ข้ออักเสบและการติดตามยา",
  "pages": "122–123",
  "topic": "กระดูกและข้อ",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 6 กระดูกและข้อ · ข้อ 16–34",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Methotrexate monitoring – NHS SPS - Specialist Pharmacy Service – The first stop for professional medicines advice",
    "url": "https://sps.nhs.uk/monitorings/methotrexate-monitoring/",
    "locator": "NHS SPS Methotrexate monitoring หัวข้อ After started or dose changed — Rheumatology patients และ Ongoing once stable — Rheumatology patients"
   }
  ],
  "key": "ple-06-04",
  "prompt": "ผู้รับ methotrexate สำหรับข้ออักเสบมารับยาต่อเนื่องแต่ไม่มีผลตรวจติดตาม ควรตรวจอะไร",
  "options": [
   {
    "text": "ตรวจวันและผลเม็ดเลือด การทำงานของตับและไตตามแผนติดตาม",
    "rationale": "methotrexate อาจกระทบเม็ดเลือดและตับ การทำงานของไตมีผลต่อการกำจัดยา ต้องทวนเวลาของผลตรวจ แนวโน้มและแผนตามระยะของการรักษา"
   },
   {
    "text": "อาศัยว่าไม่มีคลื่นไส้จึงไม่ต้องตรวจเลือด",
    "rationale": "ความผิดปกติทางห้องปฏิบัติการอาจเกิดโดยไม่มีอาการเตือน"
   },
   {
    "text": "รอตรวจเม็ดเลือดเมื่อมีจ้ำเลือดแล้วเท่านั้น",
    "rationale": "การตรวจตามกำหนดช่วยพบความผิดปกติก่อนเกิดภาวะแทรกซ้อน"
   },
   {
    "text": "ดูผลยูเรตเพียงค่าเดียวแล้วจ่ายต่อ",
    "rationale": "ยูเรตไม่ใช่การติดตามพิษต่อไขกระดูก ตับ หรือการขับ methotrexate"
   }
  ],
  "correct": 0,
  "clinicalNote": "methotrexate อาจกระทบเม็ดเลือดและตับ การทำงานของไตมีผลต่อการกำจัดยา ต้องทวนเวลาของผลตรวจ แนวโน้มและแผนตามระยะของการรักษา",
  "issues": [],
  "independentApproval": false
 },
 "ple-06-05": {
  "id": "ple-06-05",
  "sourceId": "ple",
  "title": "เลือกยาบรรเทาปวดในวัยสูงอายุ",
  "pages": "123–125",
  "topic": "กระดูกและข้อ",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 6 กระดูกและข้อ · ข้อ 35–40",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG226 · Osteoarthritis in over 16s",
    "url": "https://www.nice.org.uk/guidance/ng226/chapter/Recommendations",
    "locator": "NICE NG226 ข้อ 1.4.2–1.4.4 ยาทา NSAID ในข้อเข่าเสื่อม และการพิจารณายากินเมื่อยาทาไม่เหมาะหรือไม่ได้ผล"
   }
  ],
  "key": "ple-06-05",
  "prompt": "ผู้สูงวัยเป็นข้อเข่าเสื่อม ใช้ยาหัวใจหลายชนิด และขอยาแก้ปวดชนิดกินเดียวกับเพื่อน ระหว่างทบทวนการรักษาควรให้ความสำคัญกับข้อใด",
  "options": [
   {
    "text": "ให้ซื้อยารูปแบบเดิมทุกเดือนโดยไม่ทบทวนผล",
    "rationale": "ต้องประเมินว่าลดปวดและช่วยทำกิจกรรมได้หรือไม่ รวมถึงผลไม่พึงประสงค์"
   },
   {
    "text": "เริ่มยากินของคนรู้จักเพราะเป็นข้อเข่าเสื่อมเหมือนกัน",
    "rationale": "ชื่อยา ขนาด โรคประจำตัวและยาร่วมของแต่ละคนอาจต่างกัน"
   },
   {
    "text": "ใช้ยากินทันทีโดยไม่ทบทวนวิธีเฉพาะที่หรือประวัติเลือดออก",
    "rationale": "ทางเลือกเฉพาะที่และความเสี่ยงจากยากินควรได้รับการพิจารณาก่อน"
   },
   {
    "text": "ตรวจยาเดิมและความเสี่ยงจากยากิน แล้วพิจารณาวิธีเฉพาะที่ เช่น NSAID ชนิดทาตามความเหมาะสม",
    "rationale": "ในข้อเข่าเสื่อม NICE เสนอ NSAID ชนิดทาเป็นทางเลือกก่อนยากินที่เหมาะสมกับรายนั้น การเลือกรูปแบบยาและระยะใช้ต้องทวนยาเดิม โรคร่วมและเป้าหมายการทำกิจกรรม"
   }
  ],
  "correct": 3,
  "clinicalNote": "ในข้อเข่าเสื่อม NICE เสนอ NSAID ชนิดทาเป็นทางเลือกก่อนยากินที่เหมาะสมกับรายนั้น การเลือกรูปแบบยาและระยะใช้ต้องทวนยาเดิม โรคร่วมและเป้าหมายการทำกิจกรรม",
  "issues": [],
  "independentApproval": false
 },
 "ple-06-06": {
  "id": "ple-06-06",
  "sourceId": "ple",
  "title": "ข้ออักเสบหลายข้อที่นิ้วมือ",
  "pages": "118, 122–123",
  "topic": "กระดูกและข้อ",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 6 กระดูกและข้อ · ข้อ 17",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Recommendations | Rheumatoid arthritis in adults: management | Guidance | NICE",
    "url": "https://www.nice.org.uk/guidance/ng100/chapter/Recommendations",
    "locator": "NICE NG100 ข้อ 1.1.1 Referral from primary care ผู้มี persistent synovitis โดยเฉพาะข้อเล็กหรือหลายข้อ แม้ผลเลือดปกติ"
   }
  ],
  "key": "ple-06-06",
  "prompt": "ผู้ใหญ่มีข้อนิ้วมือหลายข้อบวมแบบเยื่อบุข้ออักเสบต่อเนื่องและฝืดตอนเช้ามาหลายสัปดาห์ ผลตรวจเบื้องต้นไม่พบการอักเสบสูง ควรทำอย่างไร",
  "options": [
   {
    "text": "บันทึกลักษณะข้อและส่งประเมินโดยอายุรแพทย์โรคข้ออย่างเร่งด่วน แม้ผลตรวจเบื้องต้นไม่สูง",
    "rationale": "ข้อนิ้วบวมต่อเนื่องและข้อฝืดตอนเช้าอาจเป็นข้ออักเสบเรื้อรัง การส่งอายุรแพทย์โรคข้อโดยเร็วมีความสำคัญ แม้ ESR/CRP ปกติหรือ rheumatoid factor เป็นลบ"
   },
   {
    "text": "ถือว่าเป็นข้อเสื่อมเสมอเพราะเป็นมานาน",
    "rationale": "การอักเสบที่ข้อเล็กหลายข้อและฝืดตอนเช้าต้องประเมินสาเหตุอื่น"
   },
   {
    "text": "รอ rheumatoid factor เป็นบวกก่อนจึงส่งต่อ",
    "rationale": "ผลลบไม่ตัดข้ออักเสบรูมาตอยด์ และการรออาจชะลอการรักษา"
   },
   {
    "text": "จ่ายยาแก้ปวดต่อทุกเดือนจนมีข้อผิดรูปก่อนส่งต่อ",
    "rationale": "ข้อผิดรูปอาจเกิดหลังความเสียหายที่ป้องกันได้ การประเมินไม่ควรรอถึงระยะนั้น"
   }
  ],
  "correct": 0,
  "clinicalNote": "ข้อนิ้วบวมต่อเนื่องและข้อฝืดตอนเช้าอาจเป็นข้ออักเสบเรื้อรัง การส่งอายุรแพทย์โรคข้อโดยเร็วมีความสำคัญ แม้ ESR/CRP ปกติหรือ rheumatoid factor เป็นลบ",
  "issues": [],
  "independentApproval": false
 },
 "ple-07-01": {
  "id": "ple-07-01",
  "sourceId": "ple",
  "title": "ผื่นเรื้อรังที่ไรผม",
  "pages": "133",
  "topic": "ผิวหนัง",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 7 ผิวหนัง · ข้อ 1–3",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "MHRA · Topical corticosteroids and withdrawal reactions",
    "locator": "About topical steroids — potency, face and eyelids",
    "url": "https://www.gov.uk/guidance/topical-corticosteroids-and-withdrawal-reactions"
   }
  ],
  "key": "ple-07-01",
  "prompt": "ผู้มีผื่นซ้ำที่คิ้วนำครีมหลายกระปุกมาโดยฉลากไม่ชัด ควรทวนอะไร",
  "options": [
   {
    "text": "ใช้ครีมที่ไม่ทราบความแรงบริเวณคิ้วต่อเพราะเคยหายคัน",
    "rationale": "ผิวหน้ามีความไวต่อผลข้างเคียงของยาทาบางชนิด การหายคันชั่วคราวไม่ยืนยันว่าควรใช้ต่อ"
   },
   {
    "text": "เก็บประวัติตำแหน่ง ระยะเวลา และตรวจชื่อกับความแรงของยาที่ใช้บริเวณใบหน้า",
    "rationale": "บริเวณคิ้วอยู่ใกล้เปลือกตา ผิวบริเวณนี้ไวต่อผลข้างเคียงของสเตียรอยด์ ควรนำบรรจุภัณฑ์หรือฉลากมาระบุตัวตนยาก่อนแนะนำให้ใช้ต่อ"
   },
   {
    "text": "ระบุชนิดผื่นจากคำว่า “คัน” เท่านั้น",
    "rationale": "อาการคันพบได้ทั้งจากการระคาย การแพ้ และโรคผิวหนังอื่น"
   },
   {
    "text": "เปลี่ยนครีมหลายอย่างพร้อมกัน",
    "rationale": "ยากต่อการแยกว่าอะไรทำให้ดีขึ้นหรือระคายมากขึ้น"
   }
  ],
  "correct": 1,
  "clinicalNote": "บริเวณคิ้วอยู่ใกล้เปลือกตา ผิวบริเวณนี้ไวต่อผลข้างเคียงของสเตียรอยด์ ควรนำบรรจุภัณฑ์หรือฉลากมาระบุตัวตนยาก่อนแนะนำให้ใช้ต่อ",
  "issues": [],
  "independentApproval": false
 },
 "ple-07-02": {
  "id": "ple-07-02",
  "sourceId": "ple",
  "title": "ตุ่มรอบปากกับอาการทางตา",
  "pages": "134",
  "topic": "ผิวหนัง",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 7 ผิวหนัง · ข้อ 4",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Herpes simplex eye infections",
    "locator": "Urgent advice; Treatment for herpes simplex eye infections — same-day eye specialist assessment",
    "url": "https://www.nhs.uk/conditions/herpes-simplex-eye-infections/"
   },
   {
    "title": "NHS · Red eye",
    "locator": "Urgent advice and Immediate action required — pain, light sensitivity and change in sight",
    "url": "https://www.nhs.uk/symptoms/red-eye/"
   }
  ],
  "key": "ple-07-02",
  "prompt": "ผู้มีตุ่มที่ริมฝีปากเริ่มปวดตาและแพ้แสง ควรทำอย่างไร",
  "options": [
   {
    "text": "ให้ใช้ขวดยาหยอดที่เหลือจากครั้งก่อนทันที",
    "rationale": "ยาที่เหลืออาจไม่เหมาะกับสาเหตุปัจจุบันและอาจปนเปื้อน"
   },
   {
    "text": "แนะนำรอดูจนครบหนึ่งสัปดาห์เสมอ",
    "rationale": "ตาแดงที่ปวดหรือการมองเห็นเปลี่ยนต้องประเมินก่อนถึงวันนัด"
   },
   {
    "text": "จัดให้ได้รับการตรวจโดยจักษุแพทย์ภายในวันเดียวกัน หากการมองเห็นเปลี่ยนไปหรืออาการรุนแรงให้ไปฉุกเฉินทันที",
    "rationale": "แผลริมฝีปากอย่างเดียวระบุสาเหตุของอาการตาไม่ได้ อาการปวดตาร่วมกับแพ้แสงต้องประเมินกระจกตาอย่างเร่งด่วน"
   },
   {
    "text": "ทายาสำหรับริมฝีปากบริเวณตาด้วย",
    "rationale": "ยาทาผิวหรือริมฝีปากไม่ใช่ยาสำหรับใช้ในตา และไม่ควรทำให้การตรวจตาล่าช้า"
   }
  ],
  "correct": 2,
  "clinicalNote": "แผลริมฝีปากอย่างเดียวระบุสาเหตุของอาการตาไม่ได้ อาการปวดตาร่วมกับแพ้แสงต้องประเมินกระจกตาอย่างเร่งด่วน",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-07-03": {
  "id": "ple-07-03",
  "sourceId": "ple",
  "title": "สิวอักเสบที่รักษาต่อเนื่อง",
  "pages": "134–135",
  "topic": "ผิวหนัง",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 7 ผิวหนัง · ข้อ 5–6",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG198 · Acne vulgaris",
    "locator": "Recommendations 1.5.11–1.5.12 — antibiotic monotherapy and review at 12 weeks",
    "url": "https://www.nice.org.uk/guidance/ng198/resources/acnevulgaris-management-pdf-66142088866501#page=16"
   }
  ],
  "key": "ple-07-03",
  "prompt": "ผู้ใช้ยาปฏิชีวนะทาสิวเดี่ยว ๆ ต่อเนื่องขอกลับมาใช้หลายเดือนโดยยังไม่ได้ประเมิน ควรทำอย่างไร",
  "options": [
   {
    "text": "ติดตามเฉพาะผิวลอกโดยไม่นับรอยโรคหรือแผลเป็น",
    "rationale": "พลาดข้อมูลความรุนแรงและผลของการรักษาซึ่งใช้กำหนดแผนต่อ"
   },
   {
    "text": "ต่อ clindamycin ทาเดี่ยวโดยดูเฉพาะว่ามีหลอดเดิมมาต่อ",
    "rationale": "การมีหลอดเดิมไม่ได้บอกว่าการใช้ยาปฏิชีวนะเดี่ยวเหมาะหรือโรคตอบสนองดี"
   },
   {
    "text": "ต่อยาปฏิชีวนะชนิดเดิมไม่จำกัดเพราะเคยทนได้",
    "rationale": "ทนยาได้ไม่ยืนยันว่าการใช้เดี่ยวต่อไปเหมาะสม"
   },
   {
    "text": "ทบทวนประสิทธิผลและแผนร่วมที่เหมาะสมกับผู้รักษาเพื่อหลีกเลี่ยงการใช้ยาปฏิชีวนะเดี่ยวต่อเนื่อง",
    "rationale": "แนวทางให้ประเมินผลเมื่อจบการรักษาช่วงแรกประมาณ 12 สัปดาห์ การทบทวนครั้งนี้ครอบคลุมทั้งผล การระคายเคือง และการลดความเสี่ยงเชื้อดื้อยา"
   }
  ],
  "correct": 3,
  "clinicalNote": "แนวทางให้ประเมินผลเมื่อจบการรักษาช่วงแรกประมาณ 12 สัปดาห์ การทบทวนครั้งนี้ครอบคลุมทั้งผล การระคายเคือง และการลดความเสี่ยงเชื้อดื้อยา",
  "issues": [],
  "independentApproval": false
 },
 "ple-07-04": {
  "id": "ple-07-04",
  "sourceId": "ple",
  "title": "สะเก็ดเงินกับแผนยาที่ออกฤทธิ์ทั่วร่างกาย",
  "pages": "135",
  "topic": "ผิวหนัง",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 7 ผิวหนัง · ข้อ 7–9",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG153 · Psoriasis: assessment and management",
    "locator": "1.5.2.12–1.5.2.16 Methotrexate and risk of hepatotoxicity",
    "url": "https://www.nice.org.uk/guidance/cg153/chapter/Recommendations"
   }
  ],
  "key": "ple-07-04",
  "prompt": "ผู้เป็นสะเก็ดเงินกำลังหารือกับแพทย์เรื่องเริ่ม methotrexate และมีประวัติดื่มแอลกอฮอล์เป็นประจำ ควรรวบรวมข้อมูลใดให้ทีมรักษา",
  "options": [
   {
    "text": "ตรวจเฉพาะว่ามีสะเก็ดที่ศอกครบสองข้างหรือไม่",
    "rationale": "ตำแหน่งผื่นไม่ตอบคำถามเรื่องความปลอดภัยต่อตับของผู้ที่จะใช้ยาระบบ"
   },
   {
    "text": "ดูเฉพาะว่ารับประทานยาได้สะดวกหรือไม่",
    "rationale": "ความสะดวกไม่ครอบคลุมพิษของยาและความจำเป็นในการติดตาม"
   },
   {
    "text": "ประเมินเพียงสัดส่วนผิวที่มีผื่น",
    "rationale": "ความกว้างของผื่นไม่บอกโรคตับและอันตรกิริยาระหว่างยา"
   },
   {
    "text": "ทวนโรคตับ การดื่ม ยาที่ใช้ และแผนติดตามความปลอดภัยก่อนเลือกรักษา",
    "rationale": "แอลกอฮอล์และโรคตับมีผลต่อการประเมินความเสี่ยงต่อตับของ methotrexate ควรรวบรวมประวัติและค่าการทำงานตับก่อนเริ่มและติดตามระหว่างใช้"
   }
  ],
  "correct": 3,
  "clinicalNote": "แอลกอฮอล์และโรคตับมีผลต่อการประเมินความเสี่ยงต่อตับของ methotrexate ควรรวบรวมประวัติและค่าการทำงานตับก่อนเริ่มและติดตามระหว่างใช้",
  "issues": [],
  "independentApproval": false
 },
 "ple-07-05": {
  "id": "ple-07-05",
  "sourceId": "ple",
  "title": "ผื่นที่เท้าในคนใส่รองเท้าปิด",
  "pages": "135–136",
  "topic": "ผิวหนัง",
  "skill": "ให้คำแนะนำและลดการเกิดซ้ำ",
  "sourceUnit": "บท 7 ผิวหนัง · ข้อ 10–11",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Athlete’s foot",
    "locator": "How you can treat athlete’s foot yourself; How to prevent athlete’s foot",
    "url": "https://www.nhs.uk/conditions/Athletes-foot/"
   }
  ],
  "key": "ple-07-05",
  "prompt": "ผู้เล่นกีฬามีผื่นคันซอกเท้าขณะใส่รองเท้าอับชื้น คำแนะนำใดช่วยลดการเกิดซ้ำระหว่างประเมินรักษา",
  "options": [
   {
    "text": "เช็ดซอกเท้าให้แห้ง เปลี่ยนถุงเท้าสะอาด และหลีกเลี่ยงการใช้ผ้าเช็ดเท้าร่วมกัน",
    "rationale": "ความอับชื้นเอื้อต่อเชื้อราที่เท้า การดูแลซอกเท้าและหลีกเลี่ยงใช้ผ้าร่วมกับผู้อื่นช่วยลดทั้งการกลับเป็นซ้ำและการแพร่เชื้อ"
   },
   {
    "text": "ให้ดูแลเฉพาะเวลาคันมาก",
    "rationale": "ความชื้นและแรงเสียดสีคงอยู่แม้คันลดลง"
   },
   {
    "text": "ใช้ผ้าเช็ดเท้าร่วมกันหลังซ้อม",
    "rationale": "อุปกรณ์ที่สัมผัสผิวอาจส่งต่อปัญหาในคนอื่น"
   },
   {
    "text": "เปลี่ยนยาทาแต่ยังใช้ถุงเท้าชื้นคู่เดิมต่อ",
    "rationale": "ความชื้นและการใช้ของร่วมกันเป็นปัจจัยที่ยังแก้ได้แม้รับการรักษาด้วยยา"
   }
  ],
  "correct": 0,
  "clinicalNote": "ความอับชื้นเอื้อต่อเชื้อราที่เท้า การดูแลซอกเท้าและหลีกเลี่ยงใช้ผ้าร่วมกับผู้อื่นช่วยลดทั้งการกลับเป็นซ้ำและการแพร่เชื้อ",
  "issues": [],
  "independentApproval": false
 },
 "ple-07-06": {
  "id": "ple-07-06",
  "sourceId": "ple",
  "title": "บวมและหายใจลำบากหลังใช้ยา",
  "pages": "136",
  "topic": "ผิวหนัง",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 7 ผิวหนัง · ข้อ 12–14",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Resuscitation Council UK · First Aid Guidelines 2025",
    "locator": "Anaphylaxis — recognition, summoning emergency services and intramuscular adrenaline",
    "url": "https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/first-aid-guidelines"
   }
  ],
  "key": "ple-07-06",
  "prompt": "ผู้รับยามีริมฝีปากบวม หายใจเสียงดัง และรู้สึกจะเป็นลม ควรทำอย่างไร",
  "options": [
   {
    "text": "ให้ยาบรรเทาคันเป็นมาตรการเดียว",
    "rationale": "ยาบรรเทาคันไม่แก้การอุดกั้นทางเดินหายใจหรือภาวะไหลเวียนล้มเหลว"
   },
   {
    "text": "ถามเฉพาะว่ามีผื่นบนใบหน้าหรือไม่แล้วรอดู",
    "rationale": "การบวมและหายใจเสียงดังสำคัญกว่าตำแหน่งของผื่นในการคัดกรองทางเดินหายใจ"
   },
   {
    "text": "รอผลตรวจภูมิแพ้ก่อนเรียกทีมฉุกเฉิน",
    "rationale": "ผลทดสอบไม่จำเป็นสำหรับการรับรู้ภาวะคุกคามชีวิต ณ จุดเกิดเหตุ"
   },
   {
    "text": "เรียกทีมฉุกเฉินทันทีและให้ adrenaline เข้ากล้ามต้นขาด้านนอกโดยผู้มีหน้าที่หรือใช้อุปกรณ์ฉีดอัตโนมัติตามแนวทาง",
    "rationale": "เมื่อบวมร่วมกับหายใจผิดปกติและหน้ามืด ให้ช่วยชีวิตทันที การซักหาสาเหตุหรือให้ยาแก้แพ้ต้องไม่ทำให้ adrenaline ล่าช้า"
   }
  ],
  "correct": 3,
  "clinicalNote": "เมื่อบวมร่วมกับหายใจผิดปกติและหน้ามืด ให้ช่วยชีวิตทันที การซักหาสาเหตุหรือให้ยาแก้แพ้ต้องไม่ทำให้ adrenaline ล่าช้า",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-07-07": {
  "id": "ple-07-07",
  "sourceId": "ple",
  "title": "ผื่นสัมผัสรองเท้าหรือสารใหม่",
  "pages": "137",
  "topic": "ผิวหนัง",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 7 ผิวหนัง · ข้อ 15–17",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Contact dermatitis: Diagnosis",
    "locator": "Identifying the cause — products, work, hobbies and symptom pattern",
    "url": "https://www.nhs.uk/conditions/contact-dermatitis/diagnosis/"
   }
  ],
  "key": "ple-07-07",
  "prompt": "ผู้มีผื่นคันหลังเปลี่ยนผลิตภัณฑ์ที่สัมผัสผิว ควรเก็บข้อมูลใด",
  "options": [
   {
    "text": "ระบุผลิตภัณฑ์และเวลาสัมผัส เทียบตำแหน่งผื่น และแนะนำหลีกเลี่ยงตัวกระตุ้นที่สงสัย",
    "rationale": "ตำแหน่งที่ผื่นเกิดและเวลาหลังสัมผัสช่วยชี้สิ่งกระตุ้น การหลีกเลี่ยงสิ่งที่สงสัยและติดตามอาการช่วยให้ประเมินเหตุได้แม่นขึ้น"
   },
   {
    "text": "ระบุชนิดผื่นจากคำว่า “คัน” เท่านั้น",
    "rationale": "อาการคันพบได้ทั้งจากการระคาย การแพ้ และโรคผิวหนังอื่น"
   },
   {
    "text": "ทดสอบผลิตภัณฑ์ใหม่ซ้ำที่ผื่นทันที",
    "rationale": "การสัมผัสซ้ำอาจทำให้ระคายหรือแพ้มากขึ้น ควรประเมินตัวกระตุ้นอย่างเป็นระบบ"
   },
   {
    "text": "เปลี่ยนครีมหลายอย่างพร้อมกัน",
    "rationale": "ยากต่อการแยกว่าอะไรทำให้ดีขึ้นหรือระคายมากขึ้น"
   }
  ],
  "correct": 0,
  "clinicalNote": "ตำแหน่งที่ผื่นเกิดและเวลาหลังสัมผัสช่วยชี้สิ่งกระตุ้น การหลีกเลี่ยงสิ่งที่สงสัยและติดตามอาการช่วยให้ประเมินเหตุได้แม่นขึ้น",
  "issues": [],
  "independentApproval": false
 },
 "ple-07-08": {
  "id": "ple-07-08",
  "sourceId": "ple",
  "title": "บาดแผลกับประวัติแพ้เพนิซิลลิน",
  "pages": "138",
  "topic": "ผิวหนัง",
  "skill": "ประเมินและบันทึกประวัติแพ้ยา",
  "sourceUnit": "บท 7 ผิวหนัง · ข้อ 18–19",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG183 · Drug allergy: diagnosis and management",
    "locator": "1.2.2–1.2.3 Documentation and sharing information — suspected medicine, reaction, timing and severity",
    "url": "https://www.nice.org.uk/guidance/cg183/resources/drug-allergy-diagnosis-and-management-pdf-35109811020229#page=16"
   }
  ],
  "key": "ple-07-08",
  "prompt": "ผู้บาดเจ็บมีบัตรแพ้ยาแต่จำไม่ได้ว่าเกิดอาการอะไร ขณะทีมกำลังประเมินแผลควรบันทึกอะไร",
  "options": [
   {
    "text": "ชื่อยาที่สงสัย อาการ เวลาที่เกิดและระดับความรุนแรง พร้อมแจ้งว่าข้อมูลใดยังไม่ทราบ",
    "rationale": "แยกข้อมูลที่ผู้ป่วยจำได้จากข้อมูลที่ต้องตามยืนยัน หากยังบอกสาเหตุของปฏิกิริยาไม่ได้ ให้บันทึกความไม่แน่นอนนั้นไว้ด้วย"
   },
   {
    "text": "ลบการแจ้งแพ้เพราะไม่พบบัตรกระดาษ",
    "rationale": "ควรบันทึกความไม่แน่นอนและสืบประวัติเพิ่มโดยรักษาข้อมูลความปลอดภัยไว้"
   },
   {
    "text": "ใช้สีหรือรูปทรงเม็ดยาแทนชื่อสาร",
    "rationale": "รูปร่างเปลี่ยนตามผู้ผลิตและระบุยาต้องสงสัยไม่ได้แน่นอน"
   },
   {
    "text": "เปลี่ยนสถานะเป็นแพ้ยาปฏิชีวนะทุกตัวเลย",
    "rationale": "ประวัติในบัตรไม่ได้ยืนยันการแพ้ข้ามทุกกลุ่ม ควรระบุเหตุการณ์และตัวยาที่เป็นไปได้"
   }
  ],
  "correct": 0,
  "clinicalNote": "แยกข้อมูลที่ผู้ป่วยจำได้จากข้อมูลที่ต้องตามยืนยัน หากยังบอกสาเหตุของปฏิกิริยาไม่ได้ ให้บันทึกความไม่แน่นอนนั้นไว้ด้วย",
  "issues": [],
  "independentApproval": false
 },
 "ple-07-09": {
  "id": "ple-07-09",
  "sourceId": "ple",
  "title": "ตาปลากับแรงกดที่เท้า",
  "pages": "138–139",
  "topic": "ผิวหนัง",
  "skill": "ให้คำแนะนำและลดการเกิดซ้ำ",
  "sourceUnit": "บท 7 ผิวหนัง · ข้อ 20–21",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Corns and calluses",
    "locator": "How you can treat corns and calluses yourself — wide shoes, cushions and footwear",
    "url": "https://www.nhs.uk/conditions/corns-and-calluses/"
   }
  ],
  "key": "ple-07-09",
  "prompt": "ผู้ตั้งครรภ์เจ็บจุดเดิมที่เท้าเมื่อสวมรองเท้าหน้าแคบ ต้องการวิธีลดแรงกด ควรแนะนำอะไร",
  "options": [
   {
    "text": "เลือกรักษาจากสีของรอยโรคเพียงอย่างเดียว",
    "rationale": "สีไม่ได้บอกสาเหตุหรือยืนยันว่าปลอดภัยต่อการใช้ผลิตภัณฑ์"
   },
   {
    "text": "ใช้รองเท้าคู่ที่กดจุดเดิมต่อ",
    "rationale": "สาเหตุทางกลยังคงอยู่"
   },
   {
    "text": "ทาสารลอกผิวทันทีตามคำแนะนำของคนรู้จักโดยไม่ถามเรื่องครรภ์",
    "rationale": "การระบุว่าตั้งครรภ์และตรวจรอยโรคมีผลต่อการเลือกวิธีดูแลที่ปลอดภัย"
   },
   {
    "text": "เลือกรองเท้าหน้ากว้างพอดีเท้า ใช้แผ่นรองนุ่มลดแรงกด และขอให้ตรวจหากเจ็บต่อเนื่อง",
    "rationale": "การลดแรงกดและเสียดสีด้วยรองเท้าที่มีพื้นที่ปลายนิ้วเหมาะสมตรงกับปัญหาที่เล่า หากปวดมากหรือรอยโรคไม่ดีขึ้นควรให้ผู้เชี่ยวชาญตรวจ"
   }
  ],
  "correct": 3,
  "clinicalNote": "การลดแรงกดและเสียดสีด้วยรองเท้าที่มีพื้นที่ปลายนิ้วเหมาะสมตรงกับปัญหาที่เล่า หากปวดมากหรือรอยโรคไม่ดีขึ้นควรให้ผู้เชี่ยวชาญตรวจ",
  "issues": [],
  "independentApproval": false
 },
 "ple-07-10": {
  "id": "ple-07-10",
  "sourceId": "ple",
  "title": "เล็บเปลี่ยนสีก่อนใช้ยารับประทาน",
  "pages": "139–140",
  "topic": "ผิวหนัง",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 7 ผิวหนัง · ข้อ 25–26",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "American Academy of Dermatology · Choosing Wisely",
    "locator": "Oral antifungal therapy for suspected nail fungus — confirm fungal infection first",
    "url": "https://www.aad.org/member/clinical-quality/clinical-care/wisely"
   }
  ],
  "key": "ple-07-10",
  "prompt": "ผู้ใหญ่ขอรับยารับประทานรักษาเชื้อราจากสีเล็บเพียงอย่างเดียว ควรทำอย่างไร",
  "options": [
   {
    "text": "เลือกผลิตภัณฑ์ที่รับประทานนานที่สุด",
    "rationale": "ระยะยาวไม่ยืนยันว่าเลือกข้อบ่งใช้ถูก"
   },
   {
    "text": "ประเมินสาเหตุและตรวจยืนยันการติดเชื้อตามแนวทางก่อนพิจารณายารับประทาน",
    "rationale": "เล็บเปลี่ยนสีมีสาเหตุอื่นได้ การตรวจตัวอย่างเล็บก่อนให้ยาต้านเชื้อราชนิดรับประทานช่วยหลีกเลี่ยงการสัมผัสยาโดยไม่มีข้อบ่งใช้"
   },
   {
    "text": "เริ่มยารับประทานจากสีเล็บเพียงอย่างเดียว",
    "rationale": "การบาดเจ็บและโรคเล็บอื่นอาจมีรูปลักษณ์คล้ายกัน"
   },
   {
    "text": "ยืนยันว่าเล็บสีเหลืองทุกกรณีเป็นเชื้อรา",
    "rationale": "โรคเล็บอื่นหรือการกระแทกอาจทำให้สีและความหนาเปลี่ยนได้เหมือนกัน"
   }
  ],
  "correct": 1,
  "clinicalNote": "เล็บเปลี่ยนสีมีสาเหตุอื่นได้ การตรวจตัวอย่างเล็บก่อนให้ยาต้านเชื้อราชนิดรับประทานช่วยหลีกเลี่ยงการสัมผัสยาโดยไม่มีข้อบ่งใช้",
  "issues": [],
  "independentApproval": false
 },
 "ple-07-11": {
  "id": "ple-07-11",
  "sourceId": "ple",
  "title": "ผื่นคันในคนร่วมบ้าน",
  "pages": "140–141",
  "topic": "ผิวหนัง",
  "skill": "ให้คำแนะนำและลดการเกิดซ้ำ",
  "sourceUnit": "บท 7 ผิวหนัง · ข้อ 28–30",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "CDC · Preventing Scabies",
    "locator": "Preventing scabies — simultaneous treatment of household members and close contacts; bedding and clothing",
    "url": "https://www.cdc.gov/scabies/prevention/"
   }
  ],
  "key": "ple-07-11",
  "prompt": "หลายคนในบ้านคันกลางคืนและได้รับการวินิจฉัยเป็นหิด การป้องกันกลับเป็นซ้ำเน้นอะไร",
  "options": [
   {
    "text": "ใช้น้ำหอมดับกลิ่นแทนการจัดการเครื่องนอน",
    "rationale": "ไม่จัดการความเสี่ยงการส่งต่อจากสิ่งของ"
   },
   {
    "text": "ประสานการรักษาผู้สัมผัสใกล้ชิดพร้อมกันและดูแลเสื้อผ้าเครื่องนอนตามคำแนะนำ",
    "rationale": "ผู้สัมผัสอาจมีตัวไรแม้ยังไม่คัน หากรักษาคนในบ้านคนละช่วงเวลาอาจติดกลับไปมา ควรประสานรักษาในช่วงเดียวกันและจัดการเสื้อผ้าเครื่องนอนที่เพิ่งใช้"
   },
   {
    "text": "รักษาทีละคนโดยรอให้แต่ละคนมีผื่นชัดก่อน",
    "rationale": "ผู้สัมผัสใกล้ชิดที่ไม่มีอาการในตอนแรกอาจยังเกี่ยวข้องกับการติดซ้ำ"
   },
   {
    "text": "ใช้ยาที่เหลือจากเด็กโตกับทุกคนรวมผู้ตั้งครรภ์ทันที",
    "rationale": "การเลือกยาและวิธีใช้ต้องคำนึงถึงอายุและปัจจัยเฉพาะราย"
   }
  ],
  "correct": 1,
  "clinicalNote": "ผู้สัมผัสอาจมีตัวไรแม้ยังไม่คัน หากรักษาคนในบ้านคนละช่วงเวลาอาจติดกลับไปมา ควรประสานรักษาในช่วงเดียวกันและจัดการเสื้อผ้าเครื่องนอนที่เพิ่งใช้",
  "issues": [],
  "independentApproval": false
 },
 "ple-07-12": {
  "id": "ple-07-12",
  "sourceId": "ple",
  "title": "ผื่นหลายตำแหน่งกับการเลือกยาทา",
  "pages": "141",
  "topic": "ผิวหนัง",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 7 ผิวหนัง · ข้อ 31–32",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "MHRA · Topical corticosteroids and withdrawal reactions",
    "locator": "About topical steroids — potency, face and eyelids",
    "url": "https://www.gov.uk/guidance/topical-corticosteroids-and-withdrawal-reactions"
   }
  ],
  "key": "ple-07-12",
  "prompt": "ผู้เรียนพบใบสั่งยาทาหลายชนิดแต่ผู้รับยาสลับว่าจะทาบริเวณใด ควรแก้ไขอย่างไร",
  "options": [
   {
    "text": "ให้ผู้รับบริการเลือกใบที่คุ้นเคยเอง",
    "rationale": "ความคุ้นเคยไม่ยืนยันเจตนาผู้สั่งหรือว่ายาที่ขัดกันปลอดภัย"
   },
   {
    "text": "จัดรายการจากชื่อการค้าที่จำได้เท่านั้น",
    "rationale": "ชื่อคล้ายกันอาจเป็นคนละตัวยาหรือความแรงและชื่อเดียวกันอาจมีหลายรูปแบบ"
   },
   {
    "text": "ทำแผนระบุตำแหน่งทา ชื่อยา ความแรง และระยะเวลาตามคำสั่งที่ตรวจสอบแล้ว",
    "rationale": "ผู้รับยาอาจใช้ยาที่แรงเกินไปบนผิวบางหรือใช้ผิดระยะเวลาได้ ควรให้ชี้ตำแหน่งและทวนวิธีใช้แต่ละหลอดตามแผนที่ตรวจสอบแล้ว"
   },
   {
    "text": "บอกให้เลือกครีมตามจำนวนครีมที่เหลือในหลอด",
    "rationale": "ปริมาณครีมที่เหลือไม่ระบุความแรง ตำแหน่ง หรือความถี่ของการทาตามคำสั่ง"
   }
  ],
  "correct": 2,
  "clinicalNote": "ผู้รับยาอาจใช้ยาที่แรงเกินไปบนผิวบางหรือใช้ผิดระยะเวลาได้ ควรให้ชี้ตำแหน่งและทวนวิธีใช้แต่ละหลอดตามแผนที่ตรวจสอบแล้ว",
  "issues": [],
  "independentApproval": false
 },
 "ple-07-13": {
  "id": "ple-07-13",
  "sourceId": "ple",
  "title": "ตุ่มน้ำบริเวณอวัยวะเพศ",
  "pages": "142",
  "topic": "ผิวหนัง",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 7 ผิวหนัง · ข้อ 33",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "CDC · Diseases characterized by genital, anal, or perianal ulcers",
    "locator": "Diagnostic evaluation of genital ulcers — syphilis tests and HSV NAAT or culture",
    "url": "https://www.cdc.gov/std/treatment-guidelines/genital-ulcers.htm"
   }
  ],
  "key": "ple-07-13",
  "prompt": "ผู้มีแผลตุ่มน้ำบริเวณอวัยวะเพศครั้งแรกต้องการยาตามรูปที่เห็นในอินเทอร์เน็ต ควรทำอะไร",
  "options": [
   {
    "text": "วินิจฉัยจากตำแหน่งตุ่มโดยไม่พิจารณาการตรวจยืนยัน",
    "rationale": "แผลอวัยวะเพศมีหลายสาเหตุ ผลตรวจจากรอยโรคช่วยให้คำแนะนำเฉพาะโรคได้เหมาะกว่า"
   },
   {
    "text": "ส่งประเมินที่คลินิกและพิจารณาการตรวจยืนยันจากรอยโรคตามแนวทาง",
    "rationale": "แผลอวัยวะเพศเกิดจากหลายสาเหตุ การตรวจจากรอยโรคที่ยังมีอยู่ช่วยประเมินเริม และทีมยังต้องพิจารณาการตรวจซิฟิลิสตามบริบท"
   },
   {
    "text": "ใช้ยาทาของคนใกล้ชิดแทนการตรวจ",
    "rationale": "ไม่รู้ชนิดโรคหรือความเหมาะของผลิตภัณฑ์"
   },
   {
    "text": "วินิจฉัยจากภาพอินเทอร์เน็ตที่ดูคล้ายที่สุด",
    "rationale": "ภาพภายนอกไม่ยืนยันเชื้อหรือสาเหตุ"
   }
  ],
  "correct": 1,
  "clinicalNote": "แผลอวัยวะเพศเกิดจากหลายสาเหตุ การตรวจจากรอยโรคที่ยังมีอยู่ช่วยประเมินเริม และทีมยังต้องพิจารณาการตรวจซิฟิลิสตามบริบท",
  "issues": [],
  "independentApproval": false
 },
 "ple-07-14": {
  "id": "ple-07-14",
  "sourceId": "ple",
  "title": "ผื่นพุพองในผู้ใช้ยากันชัก",
  "pages": "142–143",
  "topic": "ผิวหนัง",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 7 ผิวหนัง · ข้อ 34–36",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Stevens-Johnson syndrome",
    "locator": "Immediate action required — rash, blistering, peeling skin and mouth or eye involvement",
    "url": "https://www.nhs.uk/conditions/stevens-johnson-syndrome/"
   },
   {
    "title": "NICE CG183 · Drug allergy: diagnosis and management",
    "locator": "1.2.2–1.2.3 Documentation and sharing information — suspected medicine, reaction, timing and severity",
    "url": "https://www.nice.org.uk/guidance/cg183/resources/drug-allergy-diagnosis-and-management-pdf-35109811020229#page=16"
   }
  ],
  "key": "ple-07-14",
  "prompt": "ผู้ใช้ยากันชักใหม่มีผื่นเจ็บทั่วตัวและแผลในปาก ควรจัดการอย่างไร",
  "options": [
   {
    "text": "ส่งประเมินภาวะแพ้ยาทางผิวหนังรุนแรงฉุกเฉิน พร้อมรายชื่อและวันเริ่มยา",
    "rationale": "ผื่นเจ็บร่วมกับรอยโรคเยื่อบุหลังเริ่มยาอาจเป็นปฏิกิริยารุนแรง ควรส่งฉุกเฉินทันทีและนำรายการยามาช่วยประเมินโดยไม่รอให้ระบุยาต้นเหตุได้ก่อน"
   },
   {
    "text": "นัดทดสอบใช้ยาตัวเดิมด้วยตนเองเพื่อพิสูจน์",
    "rationale": "การสัมผัสซ้ำอาจเป็นอันตราย โดยเฉพาะเมื่อมีสัญญาณรุนแรง"
   },
   {
    "text": "จัดเป็นผื่นแพ้ชนิดไม่รุนแรงจากสีผื่น",
    "rationale": "ระดับความรุนแรงขึ้นกับระบบอวัยวะ อาการทั่วไป และเยื่อบุด้วย"
   },
   {
    "text": "สรุปว่าผื่นจากยาเป็นผลข้างเคียงปกติที่ทนต่อได้",
    "rationale": "การมีไข้และเยื่อบุอักเสบเป็นสัญญาณที่ต้องพิจารณาปฏิกิริยารุนแรง"
   }
  ],
  "correct": 0,
  "clinicalNote": "ผื่นเจ็บร่วมกับรอยโรคเยื่อบุหลังเริ่มยาอาจเป็นปฏิกิริยารุนแรง ควรส่งฉุกเฉินทันทีและนำรายการยามาช่วยประเมินโดยไม่รอให้ระบุยาต้นเหตุได้ก่อน",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-07-15": {
  "id": "ple-07-15",
  "sourceId": "ple",
  "title": "คันหนังศีรษะในเด็กนักเรียน",
  "pages": "143",
  "topic": "ผิวหนัง",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 7 ผิวหนัง · ข้อ 37",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Head lice and nits",
    "locator": "How to check if someone has head lice; Wet combing",
    "url": "https://www.nhs.uk/conditions/head-lice-and-nits/"
   }
  ],
  "key": "ple-07-15",
  "prompt": "ผู้ปกครองสงสัยเหาเพราะพบจุดขาวบนเส้นผม วิธีช่วยยืนยันคืออะไร",
  "options": [
   {
    "text": "นับจุดสีขาวบนเส้นผมแล้วเริ่มยาทุกคนโดยไม่ตรวจ",
    "rationale": "จุดที่เห็นอาจเป็นไข่เก่าหรือสิ่งตกค้าง ต้องยืนยันว่าเหายังมีชีวิต"
   },
   {
    "text": "ตรวจหาเหาตัวเป็นด้วยหวีซี่ถี่และประเมินคนใกล้ชิด",
    "rationale": "ไข่เก่าหรือรังแคอาจคล้ายสิ่งที่เห็นบนเส้นผม การพบเหาที่มีชีวิตยืนยันว่ามีการติดในปัจจุบัน"
   },
   {
    "text": "ใช้การมีเพื่อนร่วมชั้นเป็นเหาแทนการตรวจเด็ก",
    "rationale": "การสัมผัสเพิ่มโอกาส แต่ยังไม่ยืนยันว่ามีเหาในเด็กคนนี้"
   },
   {
    "text": "สรุปจากสะเก็ดสีขาวทุกชนิด",
    "rationale": "สะเก็ดอาจเป็นรังแคหรือสิ่งตกค้าง"
   }
  ],
  "correct": 1,
  "clinicalNote": "ไข่เก่าหรือรังแคอาจคล้ายสิ่งที่เห็นบนเส้นผม การพบเหาที่มีชีวิตยืนยันว่ามีการติดในปัจจุบัน",
  "issues": [],
  "independentApproval": false
 },
 "ple-07-16": {
  "id": "ple-07-16",
  "sourceId": "ple",
  "title": "ตุ่มผิวขรุขระที่มือ",
  "pages": "143–144",
  "topic": "ผิวหนัง",
  "skill": "ให้คำแนะนำและลดการเกิดซ้ำ",
  "sourceUnit": "บท 7 ผิวหนัง · ข้อ 38–39",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Warts and verrucas",
    "locator": "How to stop warts and verrucas spreading — avoid picking and sharing personal items",
    "url": "https://www.nhs.uk/conditions/warts-and-verrucas/"
   }
  ],
  "key": "ple-07-16",
  "prompt": "ผู้มีหูดที่มือแกะจนเลือดออกบ่อย คำแนะนำเพื่อลดการแพร่ที่เหมาะคืออะไร",
  "options": [
   {
    "text": "ใช้กรรไกรตัดหูดที่บ้านแล้วนำกรรไกรไปใช้ร่วมกัน",
    "rationale": "ทำให้เกิดเลือดออกหรือแผล และทำให้อุปกรณ์สัมผัสรอยโรค"
   },
   {
    "text": "หลีกเลี่ยงการแกะเกาและแยกอุปกรณ์ที่สัมผัสรอยโรค",
    "rationale": "การแกะหูดทำให้ผิวบาดเจ็บและอาจพาไวรัสไปยังผิวบริเวณอื่นได้ ควรหลีกเลี่ยงใช้ผ้าเช็ดตัวหรือของที่สัมผัสรอยโรคร่วมกัน"
   },
   {
    "text": "ใช้ตะไบเดียวกันกับผิวปกติและรอยโรค",
    "rationale": "เพิ่มโอกาสกระจายไปยังผิวอื่น"
   },
   {
    "text": "แกะจนแบนแล้วข้ามการดูแลแผล",
    "rationale": "การแกะทำให้เลือดออกและเพิ่มโอกาสกระจาย"
   }
  ],
  "correct": 1,
  "clinicalNote": "การแกะหูดทำให้ผิวบาดเจ็บและอาจพาไวรัสไปยังผิวบริเวณอื่นได้ ควรหลีกเลี่ยงใช้ผ้าเช็ดตัวหรือของที่สัมผัสรอยโรคร่วมกัน",
  "issues": [],
  "independentApproval": false
 },
 "ple-07-17": {
  "id": "ple-07-17",
  "sourceId": "ple",
  "title": "ผลิตภัณฑ์ทาผิวซ้ำและไวต่อแสง",
  "pages": "139–140",
  "topic": "ผิวหนัง",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 7 ผิวหนัง · ข้อ 22–24, 27",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Contact dermatitis: Diagnosis",
    "locator": "Identifying the cause — products, work, hobbies and symptom pattern",
    "url": "https://www.nhs.uk/conditions/contact-dermatitis/diagnosis/"
   },
   {
    "title": "DermNet · Photocontact dermatitis",
    "locator": "How is photocontact dermatitis diagnosed? — temporal association of skin contact and sun exposure",
    "url": "https://dermnetnz.org/topics/photocontact-dermatitis"
   }
  ],
  "key": "ple-07-17",
  "prompt": "ผู้มีฝ้าใช้เครื่องสำอางและยาทาหลายชนิดโดยไม่ทราบส่วนประกอบ และเกิดระคายผิวหลังเริ่มผลิตภัณฑ์ใหม่ ควรเก็บอะไร",
  "options": [
   {
    "text": "ติดตามเฉพาะสีผื่นโดยไม่ถามตำแหน่งสัมผัส",
    "rationale": "สีเพียงอย่างเดียวไม่เชื่อมโยงกับการสัมผัสหรือยา"
   },
   {
    "text": "สันนิษฐานว่าฝ้ากำเริบจึงเพิ่มผลิตภัณฑ์ใหม่อีกชนิดทันที",
    "rationale": "ต้องแยกผื่นระคายกับภาวะเดิมก่อน มิฉะนั้นจะยิ่งยากต่อการระบุต้นเหตุ"
   },
   {
    "text": "เปลี่ยนครีมหลายอย่างพร้อมกัน",
    "rationale": "ยากต่อการแยกว่าอะไรทำให้ดีขึ้นหรือระคายมากขึ้น"
   },
   {
    "text": "บันทึกชื่อผลิตภัณฑ์ วิธีใช้ เวลาเริ่มและอาการที่สัมพันธ์กับการสัมผัส",
    "rationale": "ให้สอบถามด้วยว่าบริเวณที่ผื่นขึ้นสัมผัสแสงแดดหรือไม่ ความสัมพันธ์กับผลิตภัณฑ์ใหม่เป็นเบาะแสและยังไม่พอระบุสารต้นเหตุ"
   }
  ],
  "correct": 3,
  "clinicalNote": "ให้สอบถามด้วยว่าบริเวณที่ผื่นขึ้นสัมผัสแสงแดดหรือไม่ ความสัมพันธ์กับผลิตภัณฑ์ใหม่เป็นเบาะแสและยังไม่พอระบุสารต้นเหตุ",
  "issues": [],
  "independentApproval": false
 },
 "ple-08-01": {
  "id": "ple-08-01",
  "sourceId": "ple",
  "title": "ตาแดงตามัวและโรคต้อหินที่ติดตามภายหลัง",
  "pages": "155",
  "topic": "ตา หู จมูก และคอ",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 8 ตา หู จมูก และคอ · ข้อ 1–3",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Red eye",
    "locator": "Urgent advice and Immediate action required — pain, light sensitivity and change in sight",
    "url": "https://www.nhs.uk/symptoms/red-eye/"
   }
  ],
  "key": "ple-08-01",
  "prompt": "ผู้รับยาหยอดตากลับมาด้วยตามัวกว่าเดิมพร้อมตาแดง ควรทำอย่างไร",
  "options": [
   {
    "text": "แนะนำยาหยอดจากโรคต้อหินที่เคยได้โดยไม่ประเมินตามัววันนี้",
    "rationale": "ประวัติต้อหินไม่ได้อธิบายทุกสาเหตุของตาแดงพร้อมการมองเห็นที่เปลี่ยน"
   },
   {
    "text": "ให้ใช้ขวดยาหยอดที่เหลือจากครั้งก่อนทันที",
    "rationale": "ยาที่เหลืออาจไม่เหมาะกับสาเหตุปัจจุบันและอาจปนเปื้อน"
   },
   {
    "text": "แนะนำรอดูจนครบหนึ่งสัปดาห์เสมอ",
    "rationale": "ตาแดงที่ปวดหรือการมองเห็นเปลี่ยนต้องประเมินก่อนถึงวันนัด"
   },
   {
    "text": "ส่งตรวจตาฉุกเฉินทันทีและให้นำยาหยอดที่ใช้ไปด้วย",
    "rationale": "ตาแดงที่การมองเห็นแย่ลงต้องประเมินฉุกเฉิน ยาหยอดที่นำมาช่วยให้ทีมทราบว่ามีการใช้ยาอะไรไปแล้ว"
   }
  ],
  "correct": 3,
  "clinicalNote": "ตาแดงที่การมองเห็นแย่ลงต้องประเมินฉุกเฉิน ยาหยอดที่นำมาช่วยให้ทีมทราบว่ามีการใช้ยาอะไรไปแล้ว",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-08-02": {
  "id": "ple-08-02",
  "sourceId": "ple",
  "title": "ตาแดงข้างเดียวร่วมกับปวดตา",
  "pages": "156–157",
  "topic": "ตา หู จมูก และคอ",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 8 ตา หู จมูก และคอ · ข้อ 4–7",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Red eye",
    "locator": "Urgent advice and Immediate action required — pain, light sensitivity and change in sight",
    "url": "https://www.nhs.uk/symptoms/red-eye/"
   }
  ],
  "key": "ple-08-02",
  "prompt": "ผู้มีตาแดงข้างเดียวและขี้ตามาก ขณะนี้เริ่มปวดตาและมองภาพไม่ชัด ควรทำอย่างไร",
  "options": [
   {
    "text": "ส่งตรวจตาฉุกเฉินทันทีเนื่องจากปวดตาและสายตาแย่ลง",
    "rationale": "ขี้ตาไม่ช่วยตัดภาวะรุนแรงเมื่อมีปวดตาและการมองเห็นเปลี่ยน การจ่ายยาเดิมซ้ำอาจทำให้ประเมินช้า"
   },
   {
    "text": "เลือกยาตามสีขี้ตาอย่างเดียว",
    "rationale": "สีของสิ่งคัดหลั่งไม่ตัดกระจกตาบาดเจ็บหรือภาวะคุกคามสายตา"
   },
   {
    "text": "ให้ใช้ขวดยาหยอดที่เหลือจากครั้งก่อนทันที",
    "rationale": "ยาที่เหลืออาจไม่เหมาะกับสาเหตุปัจจุบันและอาจปนเปื้อน"
   },
   {
    "text": "เลือกยาหยอดตามปริมาณขี้ตาโดยไม่ถามการมองเห็น",
    "rationale": "ขี้ตามากไม่ตัดภาวะคุกคามสายตาเมื่อมีปวดตาและตามัว"
   }
  ],
  "correct": 0,
  "clinicalNote": "ขี้ตาไม่ช่วยตัดภาวะรุนแรงเมื่อมีปวดตาและการมองเห็นเปลี่ยน การจ่ายยาเดิมซ้ำอาจทำให้ประเมินช้า",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-08-03": {
  "id": "ple-08-03",
  "sourceId": "ple",
  "title": "อาการทางตาที่เปลี่ยนระหว่างใช้ยา",
  "pages": "157–158",
  "topic": "ตา หู จมูก และคอ",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 8 ตา หู จมูก และคอ · ข้อ 8–9",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Red eye",
    "locator": "Urgent advice and Immediate action required — pain, light sensitivity and change in sight",
    "url": "https://www.nhs.uk/symptoms/red-eye/"
   }
  ],
  "key": "ple-08-03",
  "prompt": "ผู้เคยมีตาแดงเล็กน้อยกลับมาด้วยแพ้แสงและตามัว ข้อมูลใดเปลี่ยนระดับความเร่งด่วน",
  "options": [
   {
    "text": "อาการแพ้แสงและการมองเห็นที่เปลี่ยนเป็นเหตุให้ส่งต่อฉุกเฉิน",
    "rationale": "แพ้แสงและการมองเห็นลดลงเป็นสัญญาณอันตรายแม้อาการตาแดงครั้งก่อนจะเล็กน้อย"
   },
   {
    "text": "แนะนำรอดูจนครบหนึ่งสัปดาห์เสมอ",
    "rationale": "ตาแดงที่ปวดหรือการมองเห็นเปลี่ยนต้องประเมินก่อนถึงวันนัด"
   },
   {
    "text": "เลือกยาตามสีขี้ตาอย่างเดียว",
    "rationale": "สีของสิ่งคัดหลั่งไม่ตัดกระจกตาบาดเจ็บหรือภาวะคุกคามสายตา"
   },
   {
    "text": "ให้ใช้คำแนะนำเดิมครั้งที่มีเพียงอาการคันตา",
    "rationale": "อาการเปลี่ยนเป็นแพ้แสงร่วมกับตามัวทำให้การติดตามแบบเดิมไม่เหมาะ"
   }
  ],
  "correct": 0,
  "clinicalNote": "แพ้แสงและการมองเห็นลดลงเป็นสัญญาณอันตรายแม้อาการตาแดงครั้งก่อนจะเล็กน้อย",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-08-04": {
  "id": "ple-08-04",
  "sourceId": "ple",
  "title": "ปวดตารุนแรง เห็นวงรอบไฟ",
  "pages": "159",
  "topic": "ตา หู จมูก และคอ",
  "skill": "คัดกรองต้อหินมุมปิดเฉียบพลัน",
  "sourceUnit": "บท 8 ตา หู จมูก และคอ · ข้อ 14–16",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Glaucoma Research Foundation · Allergy and decongestant medications",
    "locator": "Angle-closure and open-angle glaucoma; checking OTC combination products with the eye specialist",
    "url": "https://glaucoma.org/articles/when-people-with-glaucoma-should-avoid-allergy-and-decongestant-medications"
   }
  ],
  "key": "ple-08-04",
  "prompt": "ผู้ใหญ่ที่ไม่เคยมีอาการต้อมาก่อนปวดตารุนแรง เห็นวงรอบดวงไฟและคลื่นไส้ ข้อใดเป็นขั้นตอนถัดไป?",
  "options": [
   {
    "text": "ใช้ผลตรวจตาปีที่แล้วตัดภาวะฉุกเฉิน",
    "rationale": "ผลเดิมไม่สะท้อนความดันตาและการมองเห็นในขณะนี้"
   },
   {
    "text": "เช็ดตาและนัดเมื่อครบสัปดาห์",
    "rationale": "อาการปวดตาร่วมกับเห็นแสงเป็นวงและคลื่นไส้ไม่ควรรอติดตามตามปกติ"
   },
   {
    "text": "ให้ทดลองยาหยอดลดคันแล้วประเมินอีกวัน",
    "rationale": "การตอบสนองต่อยาลดคันไม่ช่วยแยกภาวะเร่งด่วน"
   },
   {
    "text": "ส่งห้องฉุกเฉินหรือจักษุฉุกเฉินทันที พร้อมแจ้งการมองเห็นที่เปลี่ยน",
    "rationale": "ยาลดคัดจมูกหรือยาแก้แพ้บางชนิดอาจกระตุ้นมุมตาปิดเฉียบพลันในผู้ที่มุมตาแคบ จึงต้องทราบชนิดต้อหินและส่วนประกอบจริงก่อนให้คำแนะนำ"
   }
  ],
  "correct": 3,
  "clinicalNote": "ยาลดคัดจมูกหรือยาแก้แพ้บางชนิดอาจกระตุ้นมุมตาปิดเฉียบพลันในผู้ที่มุมตาแคบ จึงต้องทราบชนิดต้อหินและส่วนประกอบจริงก่อนให้คำแนะนำ",
  "issues": [],
  "independentApproval": false
 },
 "ple-08-05": {
  "id": "ple-08-05",
  "sourceId": "ple",
  "title": "ปวดหูและการได้ยินเปลี่ยน",
  "pages": "160",
  "topic": "ตา หู จมูก และคอ",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 8 ตา หู จมูก และคอ · ข้อ 17–18",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Ear infections",
    "locator": "Urgent advice — new hearing loss or change in hearing; clinical examination of the ear",
    "url": "https://www.nhs.uk/conditions/ear-infections/"
   }
  ],
  "key": "ple-08-05",
  "prompt": "ผู้มีไข้และปวดหูเริ่มฟังเสียงข้างนั้นไม่ชัด ควรทำอย่างไร",
  "options": [
   {
    "text": "ให้จดเพียงความดังของเสียงที่ไม่ได้ยินแล้วรอนัดเดิม",
    "rationale": "การได้ยินที่เปลี่ยนร่วมกับปวดหูหรือไข้ควรได้รับการประเมินเร่งด่วน"
   },
   {
    "text": "ส่งประเมินหูอย่างเร่งด่วน พร้อมบอกลำดับอาการและการได้ยินที่เปลี่ยน",
    "rationale": "ได้ยินลดลงใหม่ในผู้ที่มีไข้และปวดหูเป็นเหตุให้ตรวจอย่างเร่งด่วน การส่องตรวจช่วยแยกโรคหูชั้นนอกและชั้นกลาง"
   },
   {
    "text": "เลือกขวดยาที่เคยใช้ครั้งก่อนโดยไม่ตรวจหู",
    "rationale": "สาเหตุและสภาพแก้วหูครั้งนี้อาจต่างจากเดิม"
   },
   {
    "text": "ถามเฉพาะว่าลงสระน้ำหรือไม่",
    "rationale": "ประวัติน้ำเข้าหูไม่เพียงพอต่อการแยกสาเหตุและภาวะแทรกซ้อน"
   }
  ],
  "correct": 1,
  "clinicalNote": "ได้ยินลดลงใหม่ในผู้ที่มีไข้และปวดหูเป็นเหตุให้ตรวจอย่างเร่งด่วน การส่องตรวจช่วยแยกโรคหูชั้นนอกและชั้นกลาง",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-08-06": {
  "id": "ple-08-06",
  "sourceId": "ple",
  "title": "ปวดหูหลังสัมผัสน้ำ",
  "pages": "160–161",
  "topic": "ตา หู จมูก และคอ",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 8 ตา หู จมูก และคอ · ข้อ 19–22",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "AAO-HNSF · Acute Otitis Externa clinical practice guideline",
    "locator": "Key action statements 2 and 7 — tympanic membrane status and non-ototoxic topical preparations",
    "url": "https://www.entnet.org/resource/aao-hnsf-updated-cpg-acute-otitis-externa-press-release-fact-sheet/"
   },
   {
    "title": "NHS · Ear infections",
    "locator": "Urgent advice — new hearing loss or change in hearing; clinical examination of the ear",
    "url": "https://www.nhs.uk/conditions/ear-infections/"
   }
  ],
  "key": "ple-08-06",
  "prompt": "ผู้ว่ายน้ำมีปวดหูและของเหลวไหลออกมา ต้องการใช้ยาหยอดของผู้อื่น ควรทำอย่างไร",
  "options": [
   {
    "text": "ยืมยาหยอดหูจากเพื่อนในสระที่เคยมีอาการคล้ายกัน",
    "rationale": "สภาพแก้วหูและสาเหตุปวดหูอาจต่างกัน ความเหมาะสมของยาจึงเทียบจากอาการอย่างเดียวไม่ได้"
   },
   {
    "text": "ใช้สำลีหรืออุปกรณ์แหย่ลึกเพื่อดูสีสิ่งคัดหลั่ง",
    "rationale": "เสี่ยงบาดเจ็บและไม่สามารถตรวจแก้วหูได้อย่างปลอดภัย"
   },
   {
    "text": "เลือกขวดยาที่เคยใช้ครั้งก่อนโดยไม่ตรวจหู",
    "rationale": "สาเหตุและสภาพแก้วหูครั้งนี้อาจต่างจากเดิม"
   },
   {
    "text": "ให้ตรวจช่องหูและแก้วหูก่อนเลือกยา พร้อมหลีกเลี่ยงการสอดของเข้าไป",
    "rationale": "ถ้าแก้วหูทะลุหรือยังสงสัยว่าทะลุ การเลือกยาหยอดต้องคำนึงถึงพิษต่อหู การตรวจหูก่อนช่วยให้เลือกชนิดยาได้ปลอดภัย"
   }
  ],
  "correct": 3,
  "clinicalNote": "ถ้าแก้วหูทะลุหรือยังสงสัยว่าทะลุ การเลือกยาหยอดต้องคำนึงถึงพิษต่อหู การตรวจหูก่อนช่วยให้เลือกชนิดยาได้ปลอดภัย",
  "issues": [],
  "independentApproval": false
 },
 "ple-08-07": {
  "id": "ple-08-07",
  "sourceId": "ple",
  "title": "ภูมิแพ้กับยาพ่นจมูก",
  "pages": "162–163",
  "topic": "ตา หู จมูก และคอ",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 8 ตา หู จมูก และคอ · ข้อ 23–28",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Allergic rhinitis",
    "locator": "Causes of allergic rhinitis; How to prevent allergic rhinitis",
    "url": "https://www.nhs.uk/conditions/allergic-rhinitis/"
   },
   {
    "title": "King’s College Hospital NHS Foundation Trust · How to use your nasal spray",
    "locator": "Patient information leaflet, p. 1 — preparation, positioning and spray technique",
    "url": "https://www.kch.nhs.uk/wp-content/uploads/2023/01/pl-058.3-nasal-spray.pdf#page=1"
   }
  ],
  "key": "ple-08-07",
  "prompt": "ผู้เข้ารับการติดตามอาการจามคัดจมูกคุมไม่ได้และหยุดยาพ่นเมื่อดีขึ้น ควรทวนอะไร",
  "options": [
   {
    "text": "พ่นเฉพาะเมื่อคัดมากโดยไม่ตรวจชนิดยาที่พ่น",
    "rationale": "ยาพ่นจมูกมีบทบาทและวิธีใช้ต่างกัน ต้องตรวจชื่อยาและการใช้จริง"
   },
   {
    "text": "ถามการสัมผัสสิ่งกระตุ้นและวิธีใช้ยาจริงก่อนปรับแผน",
    "rationale": "สิ่งกระตุ้นที่ยังสัมผัสและเทคนิคพ่นที่คลาดเคลื่อนอาจอธิบายอาการที่ยังคุมไม่ได้ ให้ผู้รับยาแสดงวิธีพ่นและบอกความถี่ที่ใช้จริง"
   },
   {
    "text": "เปลี่ยนยาแก้แพ้ทุกครั้งโดยไม่เก็บประวัติ",
    "rationale": "อาจพลาดสิ่งกระตุ้นที่ลดได้หรือการใช้ยาที่คลาดเคลื่อน"
   },
   {
    "text": "สรุปว่าติดเชื้อแบคทีเรียเมื่อมีน้ำมูก",
    "rationale": "น้ำมูกและจามเพียงอย่างเดียวไม่ยืนยันการติดเชื้อที่ต้องใช้ยาปฏิชีวนะ"
   }
  ],
  "correct": 1,
  "clinicalNote": "สิ่งกระตุ้นที่ยังสัมผัสและเทคนิคพ่นที่คลาดเคลื่อนอาจอธิบายอาการที่ยังคุมไม่ได้ ให้ผู้รับยาแสดงวิธีพ่นและบอกความถี่ที่ใช้จริง",
  "issues": [],
  "independentApproval": false
 },
 "ple-08-08": {
  "id": "ple-08-08",
  "sourceId": "ple",
  "title": "ไซนัสอักเสบกับประวัติแพ้ยา",
  "pages": "164",
  "topic": "ตา หู จมูก และคอ",
  "skill": "ประเมินและบันทึกประวัติแพ้ยา",
  "sourceUnit": "บท 8 ตา หู จมูก และคอ · ข้อ 29–30",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG183 · Drug allergy: diagnosis and management",
    "locator": "1.2.2–1.2.3 Documentation and sharing information — suspected medicine, reaction, timing and severity",
    "url": "https://www.nice.org.uk/guidance/cg183/resources/drug-allergy-diagnosis-and-management-pdf-35109811020229#page=16"
   }
  ],
  "key": "ple-08-08",
  "prompt": "ทีมกำลังเลือกยาสำหรับผู้มีอาการไซนัสที่มีคำว่าแพ้ยาบนใบส่งตัว ควรตรวจสอบอะไร",
  "options": [
   {
    "text": "ลงบันทึกว่าแพ้ยาทุกชนิดในกลุ่มทันที",
    "rationale": "การห้ามทั้งกลุ่มโดยไม่ทราบปฏิกิริยาอาจตัดทางเลือกโดยไม่มีเหตุผล"
   },
   {
    "text": "ตีความคำว่าแพ้ Penicillin ว่าเป็น anaphylaxis ทุกราย",
    "rationale": "ประวัติผื่นช้า อาการข้างเคียง และปฏิกิริยาทันทีมีนัยต่อการเลือกยาต่างกัน"
   },
   {
    "text": "ใช้สีหรือรูปทรงเม็ดยาแทนชื่อสาร",
    "rationale": "รูปร่างเปลี่ยนตามผู้ผลิตและระบุยาต้องสงสัยไม่ได้แน่นอน"
   },
   {
    "text": "ซักชื่อยา ลักษณะอาการและเวลาที่เกิดก่อนส่งข้อมูลในการเลือกยา",
    "rationale": "ชื่อยาที่เคยได้รับ ลักษณะปฏิกิริยาและเวลาหลังใช้ช่วยทีมแยกอาการไม่พึงประสงค์จากการแพ้ การมีข้อความว่าแพ้ยาบนใบส่งตัวเพียงอย่างเดียวยังเลือกยาทดแทนไม่ได้"
   }
  ],
  "correct": 3,
  "clinicalNote": "ชื่อยาที่เคยได้รับ ลักษณะปฏิกิริยาและเวลาหลังใช้ช่วยทีมแยกอาการไม่พึงประสงค์จากการแพ้ การมีข้อความว่าแพ้ยาบนใบส่งตัวเพียงอย่างเดียวยังเลือกยาทดแทนไม่ได้",
  "issues": [],
  "independentApproval": false
 },
 "ple-08-09": {
  "id": "ple-08-09",
  "sourceId": "ple",
  "title": "คัดจมูกมากขึ้นหลังพ่นยาบ่อย",
  "pages": "165",
  "topic": "ตา หู จมูก และคอ",
  "skill": "แยกภาวะคัดจมูกจากยา",
  "sourceUnit": "บท 8 ตา หู จมูก และคอ · ข้อ 31",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG5 · Medicines optimisation",
    "locator": "1.2 Medicines-related communication systems and 1.3 Medicines reconciliation — current medicine name, strength, form, dose, timing and frequency",
    "url": "https://www.nice.org.uk/guidance/ng5/chapter/recommendations"
   }
  ],
  "key": "ple-08-09",
  "prompt": "ผู้รับบริการใช้ยาพ่น oxymetazoline นานกว่าที่ฉลากแนะนำแล้วพ่นถี่ขึ้น เพราะรู้สึกคัดจมูกมากกว่าเดิม ควรทบทวนอย่างไร?",
  "options": [
   {
    "text": "เพิ่มความถี่จนโล่งตลอดวัน",
    "rationale": "การขยายการสัมผัสยาอาจยิ่งคงปัญหาไว้"
   },
   {
    "text": "ทวนระยะเวลาและจำนวนครั้งที่พ่น ประเมิน rebound congestion และวางแผนหยุดการใช้ที่เกินคำแนะนำ",
    "rationale": "เมื่อบันทึกสองแหล่งไม่ตรงกัน ให้ตรวจฉลากหรือสอบทานกับผู้สั่งเดิมให้ครบก่อนส่งมอบ รูปลักษณ์ภายนอกอาจเหมือนกันระหว่างยาและความแรงต่างกัน"
   },
   {
    "text": "ถือว่ามีการติดเชื้อแบคทีเรียจากอาการคัดจมูกเพียงอย่างเดียว",
    "rationale": "อาการเดี่ยวไม่ยืนยันสาเหตุดังกล่าว"
   },
   {
    "text": "สลับยี่ห้อที่มีตัวยาเดิมแล้วใช้ต่อ",
    "rationale": "การเปลี่ยนชื่อการค้าไม่ได้ลดการได้รับยาลดคัดจมูกกลุ่มเดิม"
   }
  ],
  "correct": 1,
  "clinicalNote": "เมื่อบันทึกสองแหล่งไม่ตรงกัน ให้ตรวจฉลากหรือสอบทานกับผู้สั่งเดิมให้ครบก่อนส่งมอบ รูปลักษณ์ภายนอกอาจเหมือนกันระหว่างยาและความแรงต่างกัน",
  "issues": [],
  "independentApproval": false
 },
 "ple-08-10": {
  "id": "ple-08-10",
  "sourceId": "ple",
  "title": "ยาหวัดในเด็กเล็ก",
  "pages": "165–166",
  "topic": "ตา หู จมูก และคอ",
  "skill": "ความปลอดภัยของยาที่ผู้ดูแลให้เด็ก",
  "sourceUnit": "บท 8 ตา หู จมูก และคอ · ข้อ 32",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "US FDA · Giving children the right medicine and dose",
    "locator": "Read the Drug Facts label — active ingredients, age or weight directions and measuring devices",
    "url": "https://www.fda.gov/drugs/safe-use-over-counter-otc-medicines-children/got-sick-kid-dont-guess-read-label-make-sure-youre-giving-your-children-right-medicine-and-right"
   }
  ],
  "key": "ple-08-10",
  "prompt": "ผู้ดูแลเด็กวัยก่อนเรียนที่ไอและมีน้ำมูก จะนำยาแก้หวัดสูตรผู้ใหญ่กับยาน้ำอีกขวดให้พร้อมกัน เภสัชกรควรประเมินอะไร?",
  "options": [
   {
    "text": "ตรวจชื่อยา ความเข้มข้น เกณฑ์อายุหรือน้ำหนักที่ใช้กำหนดขนาด และหน่วยบนอุปกรณ์ตวง",
    "rationale": "ปริมาตรเดิมอาจให้ปริมาณตัวยาต่างไปเมื่อความเข้มข้นเปลี่ยน ต้องอิงน้ำหนักหรืออายุตามฉลากและใช้อุปกรณ์ที่อ่านหน่วยตรงกัน"
   },
   {
    "text": "เลือกเฉพาะขวดที่มีคำว่าเด็กโดยไม่อ่านส่วนประกอบ",
    "rationale": "คำบนฉลากด้านหน้าไม่พอสำหรับยืนยันความเหมาะสมรายบุคคล"
   },
   {
    "text": "แบ่งครึ่งปริมาตรจากฉลากผู้ใหญ่เสมอ",
    "rationale": "การใช้ยาในเด็กขึ้นกับอายุ น้ำหนัก ตัวยา และผลิตภัณฑ์ ไม่ใช้สัดส่วนของผู้ใหญ่อัตโนมัติ"
   },
   {
    "text": "แยกใช้ตามสีของน้ำเชื่อม",
    "rationale": "สีไม่ยืนยันตัวยาหรือความเข้มข้น"
   }
  ],
  "correct": 0,
  "clinicalNote": "ปริมาตรเดิมอาจให้ปริมาณตัวยาต่างไปเมื่อความเข้มข้นเปลี่ยน ต้องอิงน้ำหนักหรืออายุตามฉลากและใช้อุปกรณ์ที่อ่านหน่วยตรงกัน",
  "issues": [],
  "independentApproval": false
 },
 "ple-08-11": {
  "id": "ple-08-11",
  "sourceId": "ple",
  "title": "เจ็บคอร่วมกับประวัติแพ้ยาและยาประจำ",
  "pages": "166–167",
  "topic": "ตา หู จมูก และคอ",
  "skill": "ใช้ยาปฏิชีวนะอย่างสมเหตุผล",
  "sourceUnit": "บท 8 ตา หู จมูก และคอ · ข้อ 33–35",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "AHRQ · Use the Teach-Back Method: Tool 5",
    "locator": "Health Literacy Universal Precautions Toolkit, 3rd ed., Tool 5: ask patients to explain instructions in their own words",
    "url": "https://www.ahrq.gov/health-literacy/improve/precautions/tool5.html"
   },
   {
    "title": "NICE NG5 · Medicines optimisation",
    "locator": "1.2 Medicines-related communication systems and 1.3 Medicines reconciliation — current medicine name, strength, form, dose, timing and frequency",
    "url": "https://www.nice.org.uk/guidance/ng5/chapter/recommendations"
   }
  ],
  "key": "ple-08-11",
  "prompt": "ผู้ใหญ่ที่มีไข้และเจ็บคอบอกว่าเคยแพ้อะม็อกซีซิลลิน และใช้ยาลดไขมันประจำ ก่อนเลือกยาปฏิชีวนะควรทบทวนอะไร?",
  "options": [
   {
    "text": "ยืนยันข้อบ่งชี้ ลักษณะอาการแพ้ และรายการยาร่วมก่อนพิจารณาทางเลือก",
    "rationale": "การให้ผู้รับยาอธิบายวิธีใช้ด้วยถ้อยคำของตนช่วยให้ผู้สอนพบจุดที่อธิบายไม่ชัด แล้วสอนและตรวจความเข้าใจอีกครั้งได้"
   },
   {
    "text": "เปลี่ยนเป็นยากลุ่มอื่นโดยไม่ตรวจยาร่วม",
    "rationale": "ยาทดแทนอาจมีปฏิกิริยากับยาที่ใช้อยู่ได้"
   },
   {
    "text": "ลบการแพ้ยาเพราะยังไม่มีบัตรแพ้ยา",
    "rationale": "ควรซักบันทึกและส่งข้อมูล ไม่ใช่ลบเหตุการณ์ที่รายงาน"
   },
   {
    "text": "เลือกยาจากคราบที่คอเพียงอย่างเดียว",
    "rationale": "อาการและรอยโรคอย่างเดียวไม่เพียงพอสำหรับทุกคน"
   }
  ],
  "correct": 0,
  "clinicalNote": "การให้ผู้รับยาอธิบายวิธีใช้ด้วยถ้อยคำของตนช่วยให้ผู้สอนพบจุดที่อธิบายไม่ชัด แล้วสอนและตรวจความเข้าใจอีกครั้งได้",
  "issues": [],
  "independentApproval": false
 },
 "ple-08-12": {
  "id": "ple-08-12",
  "sourceId": "ple",
  "title": "เจ็บคอและความน่าจะเป็นของเชื้อ",
  "pages": "167–168",
  "topic": "ตา หู จมูก และคอ",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 8 ตา หู จมูก และคอ · ข้อ 36–38",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "CDC · Clinical Guidance for Group A Streptococcal Pharyngitis",
    "locator": "Testing and diagnosis — viral features, RADT or throat culture and negative test in children",
    "url": "https://www.cdc.gov/group-a-strep/hcp/clinical-guidance/strep-throat.html"
   }
  ],
  "key": "ple-08-12",
  "prompt": "ตามแนวทาง CDC เด็กวัยเรียนมีไข้และเจ็บคอ โดยไม่มีลักษณะชี้ไวรัสชัดเจนและไม่มีสัญญาณอันตราย ขั้นตอนใดเหมาะก่อนให้ยาปฏิชีวนะรักษาคออักเสบจากเชื้อสเตรป",
  "options": [
   {
    "text": "ใช้ยาที่เหลือของเพื่อนซึ่งเคยเจ็บคอเหมือนกัน",
    "rationale": "คนละเหตุการณ์อาจมีสาเหตุ การแพ้ยา และแผนรักษาต่างกัน"
   },
   {
    "text": "เลือกยาปฏิชีวนะทุกคนที่ไม่มีน้ำมูก",
    "rationale": "ไม่มีน้ำมูกเป็นเพียงองค์ประกอบหนึ่ง ไม่ยืนยัน group A streptococcus"
   },
   {
    "text": "ส่งประเมินความเหมาะสมและตรวจยืนยันการติดเชื้อสเตรปตามแนวทางก่อนรักษา",
    "rationale": "ตามแนวทาง CDC หากไม่มีอาการชี้ไวรัสชัด การตรวจร่างกายอย่างเดียวแยกเชื้อสเตรปไม่ได้ ให้ทีมพิจารณา RADT หรือเพาะเชื้อก่อนให้ยาสำหรับเชื้อที่ยืนยันแล้ว"
   },
   {
    "text": "ใช้จำนวนวันที่มีไข้แทนการประเมินอาการหรือทดสอบ",
    "rationale": "ระยะเวลามีไข้ไม่มีความจำเพาะพอแยกเชื้อไวรัสและแบคทีเรีย"
   }
  ],
  "correct": 2,
  "clinicalNote": "ตามแนวทาง CDC หากไม่มีอาการชี้ไวรัสชัด การตรวจร่างกายอย่างเดียวแยกเชื้อสเตรปไม่ได้ ให้ทีมพิจารณา RADT หรือเพาะเชื้อก่อนให้ยาสำหรับเชื้อที่ยืนยันแล้ว",
  "issues": [],
  "independentApproval": false
 },
 "ple-08-13": {
  "id": "ple-08-13",
  "sourceId": "ple",
  "title": "เจ็บคอในเด็กกับปัญหารายการยา",
  "pages": "168–169",
  "topic": "ตา หู จมูก และคอ",
  "skill": "ประเมินและบันทึกประวัติแพ้ยา",
  "sourceUnit": "บท 8 ตา หู จมูก และคอ · ข้อ 38–40",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "US FDA · Giving children the right medicine and dose",
    "locator": "Read the Drug Facts label — active ingredients, age or weight directions and measuring devices",
    "url": "https://www.fda.gov/drugs/safe-use-over-counter-otc-medicines-children/got-sick-kid-dont-guess-read-label-make-sure-youre-giving-your-children-right-medicine-and-right"
   },
   {
    "title": "NICE CG183 · Drug allergy: diagnosis and management",
    "locator": "1.2.2–1.2.3 Documentation and sharing information — suspected medicine, reaction, timing and severity",
    "url": "https://www.nice.org.uk/guidance/cg183/resources/drug-allergy-diagnosis-and-management-pdf-35109811020229#page=16"
   }
  ],
  "key": "ple-08-13",
  "prompt": "เด็กกลับมาหลังรักษาเจ็บคอพร้อมยาหลายแหล่งและมีประวัติแพ้ยาแก้ไข้ ควรทำอะไร",
  "options": [
   {
    "text": "ลบการแจ้งแพ้เพราะไม่พบบัตรกระดาษ",
    "rationale": "ควรบันทึกความไม่แน่นอนและสืบประวัติเพิ่มโดยรักษาข้อมูลความปลอดภัยไว้"
   },
   {
    "text": "ใช้สีหรือรูปทรงเม็ดยาแทนชื่อสาร",
    "rationale": "รูปร่างเปลี่ยนตามผู้ผลิตและระบุยาต้องสงสัยไม่ได้แน่นอน"
   },
   {
    "text": "วัดยาน้ำของเด็กจากจำนวนช้อนที่ระบุบนขวดเดิม",
    "rationale": "ความแรงอาจต่างกัน และต้องทราบว่าตัวยานั้นเป็นรายการที่เคยแพ้หรือไม่"
   },
   {
    "text": "ตรวจยาทุกขวด ความแรง น้ำหนัก และบันทึกลักษณะแพ้ยาก่อนเสนอขนาดหรือยาทดแทน",
    "rationale": "การตรวจแต่ละขวดช่วยพบทั้งยาซ้ำและความแรงที่ต่างกัน การบันทึกชื่อยาและอาการที่สงสัยว่าแพ้แยกจากขนาดยาช่วยให้ผู้ดูแลวางแผนได้ถูกต้อง"
   }
  ],
  "correct": 3,
  "clinicalNote": "การตรวจแต่ละขวดช่วยพบทั้งยาซ้ำและความแรงที่ต่างกัน การบันทึกชื่อยาและอาการที่สงสัยว่าแพ้แยกจากขนาดยาช่วยให้ผู้ดูแลวางแผนได้ถูกต้อง",
  "issues": [],
  "independentApproval": false
 },
 "ple-08-14": {
  "id": "ple-08-14",
  "sourceId": "ple",
  "title": "จ่ายยาหยอดตาคนละรูปแบบ",
  "pages": "158–159",
  "topic": "ตา หู จมูก และคอ",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 8 ตา หู จมูก และคอ · ข้อ 10–13",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG5 · Medicines optimisation",
    "locator": "1.2 Medicines-related communication systems and 1.3 Medicines reconciliation — current medicine name, strength, form, dose, timing and frequency",
    "url": "https://www.nice.org.uk/guidance/ng5/chapter/recommendations"
   }
  ],
  "key": "ple-08-14",
  "prompt": "ผู้ป่วยขอเติมยาเดิมตามสีกล่อง แต่รายการที่นำมามีชื่อสามัญต่างกัน ควรทวนอะไร",
  "options": [
   {
    "text": "ให้ผู้รับบริการเลือกใบที่คุ้นเคยเอง",
    "rationale": "ความคุ้นเคยไม่ยืนยันเจตนาผู้สั่งหรือว่ายาที่ขัดกันปลอดภัย"
   },
   {
    "text": "ใช้สีฝาขวดเพียงอย่างเดียวระบุชื่อยาหยอด",
    "rationale": "การระบุผลิตภัณฑ์ต้องตรวจชื่อ ความแรง รูปแบบ และวิธีใช้ตามฉลาก"
   },
   {
    "text": "จัดรายการจากชื่อการค้าที่จำได้เท่านั้น",
    "rationale": "ชื่อคล้ายกันอาจเป็นคนละตัวยาหรือความแรงและชื่อเดียวกันอาจมีหลายรูปแบบ"
   },
   {
    "text": "ตรวจชื่อสามัญ ความแรง รูปแบบและข้อบ่งใช้ก่อนเลือกรายการจ่าย",
    "rationale": "แม้แพ็กเกจคล้ายกัน ผลิตภัณฑ์อาจมีตัวยา ความแรง หรือทางให้ยาต่างกัน ให้ยืนยันคำสั่งจริงกับฉลากก่อนจ่ายซ้ำ"
   }
  ],
  "correct": 3,
  "clinicalNote": "แม้แพ็กเกจคล้ายกัน ผลิตภัณฑ์อาจมีตัวยา ความแรง หรือทางให้ยาต่างกัน ให้ยืนยันคำสั่งจริงกับฉลากก่อนจ่ายซ้ำ",
  "issues": [],
  "independentApproval": false
 },
 "ple-09-01": {
  "id": "ple-09-01",
  "sourceId": "ple",
  "title": "ประเมินรูปแบบปวดศีรษะ",
  "pages": "182–183",
  "topic": "ระบบประสาทและจิตเวช",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 9 ระบบประสาทและจิตเวช · ข้อ 1–4",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG150 · Headaches in over 12s",
    "locator": "1.1 Assessment and 1.2 Diagnosis — headache features, diary and medication use",
    "url": "https://www.nice.org.uk/guidance/cg150/chapter/Recommendations"
   }
  ],
  "key": "ple-09-01",
  "prompt": "ผู้ปวดศีรษะเป็น ๆ หาย ๆ จำความถี่ไม่ได้ ข้อมูลใดช่วยติดตามที่สุด",
  "options": [
   {
    "text": "วินิจฉัยจากการปวดข้างเดียวหรือสองข้างเพียงข้อเดียว",
    "rationale": "แต่ละโรคมีอาการทับซ้อนและต้องคัดสัญญาณอันตราย"
   },
   {
    "text": "บันทึกวัน เวลา ระยะเวลา ความรุนแรง อาการร่วม และยาแก้ปวดที่ใช้",
    "rationale": "บันทึกลักษณะอาการและยาที่ใช้ในวันเดียวกัน ช่วยให้เทียบความถี่ ตัวกระตุ้น การตอบสนอง และจำนวนวันที่ต้องใช้ยาแก้ปวดได้"
   },
   {
    "text": "ใช้คำแนะนำจากครั้งก่อนแม้ลักษณะอาการเปลี่ยนไป",
    "rationale": "การเปลี่ยนแปลงรูปแบบปวดอาจเป็นเหตุให้ประเมินใหม่"
   },
   {
    "text": "บันทึกเฉพาะจำนวนวันลาป่วยแล้วคำนวณความถี่ปวด",
    "rationale": "ผู้ป่วยอาจปวดในวันที่ทำงานได้ด้วย จึงไม่แทนจำนวนวันปวดจริง"
   }
  ],
  "correct": 1,
  "clinicalNote": "บันทึกลักษณะอาการและยาที่ใช้ในวันเดียวกัน ช่วยให้เทียบความถี่ ตัวกระตุ้น การตอบสนอง และจำนวนวันที่ต้องใช้ยาแก้ปวดได้",
  "issues": [],
  "independentApproval": false
 },
 "ple-09-02": {
  "id": "ple-09-02",
  "sourceId": "ple",
  "title": "ไมเกรนกับโรคร่วม",
  "pages": "183",
  "topic": "ระบบประสาทและจิตเวช",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 9 ระบบประสาทและจิตเวช · ข้อ 5",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG150 · Headaches in over 12s",
    "locator": "1.1 Assessment and 1.2 Diagnosis — headache features, diary and medication use",
    "url": "https://www.nice.org.uk/guidance/cg150/chapter/Recommendations"
   },
   {
    "title": "DailyMed · Sumatriptan tablets, prescribing information",
    "locator": "4 Contraindications and 5.1 Myocardial ischemia — ischemic coronary disease and coronary vasospasm",
    "url": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=2efd4269-5657-9669-e063-6394a90a583a"
   }
  ],
  "key": "ple-09-02",
  "prompt": "ผู้ป่วยมีโรคหลอดเลือดและต้องการยาแก้ไมเกรนที่เคยใช้เมื่อหลายปีก่อน ควรทำอะไร",
  "options": [
   {
    "text": "ต่อยารักษาไมเกรนยี่ห้อเดิมทันทีเพราะเคยใช้ได้สมัยก่อน",
    "rationale": "ข้อห้ามของยาบางชนิดเปลี่ยนไปเมื่อมีโรคหัวใจหรือหลอดเลือดเพิ่มขึ้น"
   },
   {
    "text": "วินิจฉัยจากการปวดข้างเดียวหรือสองข้างเพียงข้อเดียว",
    "rationale": "แต่ละโรคมีอาการทับซ้อนและต้องคัดสัญญาณอันตราย"
   },
   {
    "text": "ทวนโรคร่วมและข้อห้ามของผลิตภัณฑ์ปัจจุบันก่อนเลือกยารักษา",
    "rationale": "ตัวอย่างเช่น sumatriptan มีข้อห้ามในโรคหลอดเลือดหัวใจขาดเลือด จึงต้องตรวจชื่อยาและชนิดโรคหลอดเลือดให้ชัดก่อนพิจารณายาเดิม"
   },
   {
    "text": "นับเฉพาะจำนวนเม็ดยาที่เหลือในกล่อง",
    "rationale": "ไม่บอกจำนวนวันที่ปวด ชนิดยา หรืออาการร่วมที่เกิดจริง"
   }
  ],
  "correct": 2,
  "clinicalNote": "ตัวอย่างเช่น sumatriptan มีข้อห้ามในโรคหลอดเลือดหัวใจขาดเลือด จึงต้องตรวจชื่อยาและชนิดโรคหลอดเลือดให้ชัดก่อนพิจารณายาเดิม",
  "issues": [],
  "independentApproval": false
 },
 "ple-09-03": {
  "id": "ple-09-03",
  "sourceId": "ple",
  "title": "ปวดศีรษะและแพ้ยาแก้ปวด",
  "pages": "184",
  "topic": "ระบบประสาทและจิตเวช",
  "skill": "ประเมินและบันทึกประวัติแพ้ยา",
  "sourceUnit": "บท 9 ระบบประสาทและจิตเวช · ข้อ 6",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG183 · Drug allergy: diagnosis and management",
    "locator": "1.2.2–1.2.3 Documentation and sharing information — suspected medicine, reaction, timing and severity",
    "url": "https://www.nice.org.uk/guidance/cg183/resources/drug-allergy-diagnosis-and-management-pdf-35109811020229#page=16"
   }
  ],
  "key": "ple-09-03",
  "prompt": "ผู้มารับบริการขอยารักษาอาการปวดแต่เล่าว่าเคยแพ้ยาแก้อักเสบ ควรถามอะไร",
  "options": [
   {
    "text": "สรุปว่าผู้ที่แพ้ยาแก้ปวดหนึ่งชนิดต้องหลีกเลี่ยงยาแก้ปวดทุกกลุ่ม",
    "rationale": "การแพ้ต้องจำแนกตามตัวยาและอาการ ไม่ควรขยายการห้ามอย่างไม่มีหลักฐาน"
   },
   {
    "text": "ชื่อยาที่สงสัย ลักษณะอาการและเวลาที่เกิด รวมทั้งยาที่เคยทนได้",
    "rationale": "คำว่าแพ้ยาแก้อักเสบกว้างเกินจะระบุความเสี่ยงได้ ระบุชื่อยา อาการ เวลาที่เริ่ม และประวัติใช้ยาบรรเทาปวดชนิดอื่นเพื่อประกอบการประเมิน"
   },
   {
    "text": "ลบการแจ้งแพ้เพราะไม่พบบัตรกระดาษ",
    "rationale": "ควรบันทึกความไม่แน่นอนและสืบประวัติเพิ่มโดยรักษาข้อมูลความปลอดภัยไว้"
   },
   {
    "text": "ใช้สีหรือรูปทรงเม็ดยาแทนชื่อสาร",
    "rationale": "รูปร่างเปลี่ยนตามผู้ผลิตและระบุยาต้องสงสัยไม่ได้แน่นอน"
   }
  ],
  "correct": 1,
  "clinicalNote": "คำว่าแพ้ยาแก้อักเสบกว้างเกินจะระบุความเสี่ยงได้ ระบุชื่อยา อาการ เวลาที่เริ่ม และประวัติใช้ยาบรรเทาปวดชนิดอื่นเพื่อประกอบการประเมิน",
  "issues": [],
  "independentApproval": false
 },
 "ple-09-04": {
  "id": "ple-09-04",
  "sourceId": "ple",
  "title": "ปวดศีรษะทุกวันช่วงงานหนัก",
  "pages": "184",
  "topic": "ระบบประสาทและจิตเวช",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 9 ระบบประสาทและจิตเวช · ข้อ 7",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG150 · Headaches in over 12s",
    "locator": "1.1 Assessment and 1.2 Diagnosis — headache features, diary and medication use",
    "url": "https://www.nice.org.uk/guidance/cg150/chapter/Recommendations"
   }
  ],
  "key": "ple-09-04",
  "prompt": "ผู้ใช้ยาแก้ปวดด้วยตนเองหลายวันต่อสัปดาห์และเริ่มปวดทุกวัน ควรทวนอะไร",
  "options": [
   {
    "text": "ใช้ปริมาณยาที่รับประทานต่อครั้งแทนจำนวนวันที่ใช้ยา",
    "rationale": "การประเมินปวดศีรษะจากใช้ยาเกินต้องสนใจความถี่เป็นจำนวนวันด้วย"
   },
   {
    "text": "ใช้คำแนะนำจากครั้งก่อนแม้ลักษณะอาการเปลี่ยนไป",
    "rationale": "การเปลี่ยนแปลงรูปแบบปวดอาจเป็นเหตุให้ประเมินใหม่"
   },
   {
    "text": "วินิจฉัยจากการปวดข้างเดียวหรือสองข้างเพียงข้อเดียว",
    "rationale": "แต่ละโรคมีอาการทับซ้อนและต้องคัดสัญญาณอันตราย"
   },
   {
    "text": "บันทึกความถี่การใช้ยาและประเมินสัญญาณอันตรายกับปัจจัยกระตุ้น",
    "rationale": "ความเสี่ยงปวดศีรษะจากการใช้ยาเกินขึ้นกับชนิดยาและจำนวนวันที่ใช้ในแต่ละเดือน พร้อมกันนั้นต้องประเมินอาการเตือนของโรคอื่นเมื่อรูปแบบปวดเปลี่ยน"
   }
  ],
  "correct": 3,
  "clinicalNote": "ความเสี่ยงปวดศีรษะจากการใช้ยาเกินขึ้นกับชนิดยาและจำนวนวันที่ใช้ในแต่ละเดือน พร้อมกันนั้นต้องประเมินอาการเตือนของโรคอื่นเมื่อรูปแบบปวดเปลี่ยน",
  "issues": [],
  "independentApproval": false
 },
 "ple-09-05": {
  "id": "ple-09-05",
  "sourceId": "ple",
  "title": "ปวดศีรษะในครรภ์",
  "pages": "185",
  "topic": "ระบบประสาทและจิตเวช",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 9 ระบบประสาทและจิตเวช · ข้อ 8",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "AAFP · Headache During Pregnancy and Breastfeeding: ACOG Recommendations",
    "locator": "Secondary headaches in pregnancy, Table 1 — change from baseline, high blood pressure and other red flags",
    "url": "https://www.aafp.org/afp/2023/0700/practice-guidelines-headache-pregnancy-breastfeeding.pdf#page=2"
   },
   {
    "title": "NICE CG150 · Headaches in over 12s",
    "locator": "1.1 Assessment and 1.2 Diagnosis — headache features, diary and medication use",
    "url": "https://www.nice.org.uk/guidance/cg150/chapter/Recommendations"
   }
  ],
  "key": "ple-09-05",
  "prompt": "ผู้ตั้งครรภ์มีอาการปวดศีรษะแตกต่างจากเดิม ต้องการซื้อยาเดิมที่เคยใช้ ควรทำอะไร",
  "options": [
   {
    "text": "ส่งประเมินโดยเร็วในวันเดียวกันเพื่อคัดภาวะรุนแรง วัดความดันและทบทวนอายุครรภ์ก่อนเลือกยาเดิม",
    "rationale": "การปวดที่เปลี่ยนจากเดิมระหว่างตั้งครรภ์เป็นสัญญาณให้ประเมินสาเหตุทุติยภูมิโดยเร็ว ควรวัดความดันและถามอาการร่วม โดยเฉพาะเมื่ออายุครรภ์ตั้งแต่ 20 สัปดาห์"
   },
   {
    "text": "สั่งยาที่เคยช่วยไมเกรนก่อนตั้งครรภ์ตามขนาดเดิม",
    "rationale": "การตั้งครรภ์และการปวดที่เปลี่ยนไปทำให้ต้องประเมินสาเหตุและความปลอดภัยใหม่"
   },
   {
    "text": "วินิจฉัยจากการปวดข้างเดียวหรือสองข้างเพียงข้อเดียว",
    "rationale": "แต่ละโรคมีอาการทับซ้อนและต้องคัดสัญญาณอันตราย"
   },
   {
    "text": "นับเฉพาะจำนวนเม็ดยาที่เหลือในกล่อง",
    "rationale": "ไม่บอกจำนวนวันที่ปวด ชนิดยา หรืออาการร่วมที่เกิดจริง"
   }
  ],
  "correct": 0,
  "clinicalNote": "การปวดที่เปลี่ยนจากเดิมระหว่างตั้งครรภ์เป็นสัญญาณให้ประเมินสาเหตุทุติยภูมิโดยเร็ว ควรวัดความดันและถามอาการร่วม โดยเฉพาะเมื่ออายุครรภ์ตั้งแต่ 20 สัปดาห์",
  "issues": [],
  "independentApproval": false
 },
 "ple-09-06": {
  "id": "ple-09-06",
  "sourceId": "ple",
  "title": "สับสนหลังหยุดดื่มแอลกอฮอล์",
  "pages": "185–186",
  "topic": "ระบบประสาทและจิตเวช",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 9 ระบบประสาทและจิตเวช · ข้อ 9–13",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG100 · Alcohol-use disorders: physical complications",
    "locator": "1.1.1 Admission to hospital and 1.1.2 Assessment and monitoring of acute alcohol withdrawal",
    "url": "https://www.nice.org.uk/guidance/cg100/chapter/Recommendations"
   }
  ],
  "key": "ple-09-06",
  "prompt": "ผู้ดื่มเป็นประจำหยุดดื่มแล้วเกิดสับสนและเห็นภาพหลอน ควรจัดการอย่างไร",
  "options": [
   {
    "text": "นัดให้คะแนนความอยากดื่มในคลินิกเดือนหน้า",
    "rationale": "อาการสับสนและเห็นภาพหลอนหลังหยุดดื่มเป็นปัญหาปัจจุบันที่ต้องประเมินทันที"
   },
   {
    "text": "จ่ายยากล่อมประสาทกลับบ้านตามคำขอโดยไม่ประเมิน",
    "rationale": "เสี่ยงกดประสาทและพลาดภาวะถอนที่ต้องติดตามใกล้ชิด"
   },
   {
    "text": "รอให้มีชักก่อนขอการประเมิน",
    "rationale": "การรออาจพลาดโอกาสดูแลภาวะถอนที่กำลังรุนแรงขึ้น"
   },
   {
    "text": "ส่งโรงพยาบาลทันทีเพื่อประเมินและดูแลภาวะถอนแอลกอฮอล์รุนแรง",
    "rationale": "สับสนและประสาทหลอนหลังหยุดดื่มทำให้ต้องกังวลภาวะถอนรุนแรง ผู้ที่มีหรือเสี่ยง delirium tremens หรือชักต้องดูแลในโรงพยาบาล"
   }
  ],
  "correct": 3,
  "clinicalNote": "สับสนและประสาทหลอนหลังหยุดดื่มทำให้ต้องกังวลภาวะถอนรุนแรง ผู้ที่มีหรือเสี่ยง delirium tremens หรือชักต้องดูแลในโรงพยาบาล",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-09-07": {
  "id": "ple-09-07",
  "sourceId": "ple",
  "title": "มือสั่นภายหลังลดการดื่ม",
  "pages": "186",
  "topic": "ระบบประสาทและจิตเวช",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 9 ระบบประสาทและจิตเวช · ข้อ 14",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG100 · Alcohol-use disorders: physical complications",
    "locator": "1.1.1 Admission to hospital and 1.1.2 Assessment and monitoring of acute alcohol withdrawal",
    "url": "https://www.nice.org.uk/guidance/cg100/chapter/Recommendations"
   }
  ],
  "key": "ple-09-07",
  "prompt": "ผู้มีอาการสั่นและนอนไม่หลับหลังลดการดื่ม ขอซื้อยากล่อมประสาทมารับประทานเอง ควรทำอย่างไร",
  "options": [
   {
    "text": "ให้ประเมินความรุนแรง ประวัติชัก และความเสี่ยงการถอนรุนแรงโดยทีมรักษา",
    "rationale": "ประวัติชักหรือเพ้อจากการถอนครั้งก่อนและอาการปัจจุบันช่วยกำหนดระดับการดูแล การเริ่มยากล่อมประสาทเองอาจบดบังอาการและทำให้รักษาช้า"
   },
   {
    "text": "กำหนดระดับถอนแอลกอฮอล์จากจำนวนกระป๋องที่ดื่มเพียงอย่างเดียว",
    "rationale": "อาการจริง ประวัติเคยชัก และโรคร่วมเปลี่ยนความเสี่ยงแม้ปริมาณดื่มใกล้เคียงกัน"
   },
   {
    "text": "จ่ายยากล่อมประสาทกลับบ้านตามคำขอโดยไม่ประเมิน",
    "rationale": "เสี่ยงกดประสาทและพลาดภาวะถอนที่ต้องติดตามใกล้ชิด"
   },
   {
    "text": "เลือกแผนจากจำนวนปีที่ดื่มเพียงอย่างเดียว",
    "rationale": "ยังต้องพิจารณาอาการปัจจุบัน โรคร่วม และประวัติเคยถอนรุนแรง"
   }
  ],
  "correct": 0,
  "clinicalNote": "ประวัติชักหรือเพ้อจากการถอนครั้งก่อนและอาการปัจจุบันช่วยกำหนดระดับการดูแล การเริ่มยากล่อมประสาทเองอาจบดบังอาการและทำให้รักษาช้า",
  "issues": [],
  "independentApproval": false
 },
 "ple-09-08": {
  "id": "ple-09-08",
  "sourceId": "ple",
  "title": "ไม่รู้สึกตัวและหายใจช้าหลังได้รับยา",
  "pages": "186–187",
  "topic": "ระบบประสาทและจิตเวช",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 9 ระบบประสาทและจิตเวช · ข้อ 15–16",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "CDC · What to Do If You Think Someone Is Overdosing",
    "locator": "Steps to respond to suspected opioid overdose — emergency services, naloxone and breathing support",
    "url": "https://www.cdc.gov/stop-overdose/response/index.html"
   }
  ],
  "key": "ple-09-08",
  "prompt": "ผู้พบเห็นรายงานว่าผู้ใช้โอปิออยด์ไม่ตอบสนองและหายใจช้าผิดปกติ สิ่งใดสำคัญที่สุด",
  "options": [
   {
    "text": "เปิดระบบฉุกเฉิน ให้ naloxone หากมีตามแนวทาง และช่วยการหายใจตามการฝึก",
    "rationale": "ผู้ไม่ตอบสนองและหายใจช้าผิดปกติต้องได้รับการช่วยหายใจตามการฝึกและเรียกระบบฉุกเฉิน ให้ naloxone เมื่อสงสัยโอปิออยด์และมียาอยู่ แม้ตอบสนองแล้วยังต้องติดตาม"
   },
   {
    "text": "รอผลตรวจปัสสาวะก่อนใช้มาตรการช่วยหายใจ",
    "rationale": "การขาดออกซิเจนอาจเกิดขึ้นระหว่างรอผล การกู้ชีพทำได้ตามสภาพผู้ป่วยและบทบาทผู้ช่วยเหลือ"
   },
   {
    "text": "ติดตามเฉพาะขนาดรูม่านตาไม่ต้องประเมินการหายใจ",
    "rationale": "การหายใจและความรู้สึกตัวเป็นข้อมูลสำคัญต่อการช่วยชีวิต"
   },
   {
    "text": "รอให้ตื่นแล้วถามปริมาณยาก่อนโทรขอความช่วยเหลือ",
    "rationale": "เมื่อหายใจไม่พอ การรออาจเกิดอันตรายรุนแรง"
   }
  ],
  "correct": 0,
  "clinicalNote": "ผู้ไม่ตอบสนองและหายใจช้าผิดปกติต้องได้รับการช่วยหายใจตามการฝึกและเรียกระบบฉุกเฉิน ให้ naloxone เมื่อสงสัยโอปิออยด์และมียาอยู่ แม้ตอบสนองแล้วยังต้องติดตาม",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-09-09": {
  "id": "ple-09-09",
  "sourceId": "ple",
  "title": "เลือกวิธีใช้นิโคตินทดแทน",
  "pages": "187–188",
  "topic": "ระบบประสาทและจิตเวช",
  "skill": "สอนใช้ยาและอุปกรณ์",
  "sourceUnit": "บท 9 ระบบประสาทและจิตเวช · ข้อ 17–20",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "CDC · How to Use Quit Smoking Medicines",
    "locator": "Nicotine patch and nicotine gum — product-specific instructions for use",
    "url": "https://www.cdc.gov/tobacco/campaign/tips/quit-smoking/quit-smoking-medications/how-to-use-quit-smoking-medicines/"
   }
  ],
  "key": "ple-09-09",
  "prompt": "ผู้เริ่มแผ่นแปะและหมากฝรั่งนิโคตินสับสนวิธีใช้ทั้งสองแบบ ควรทำอย่างไร",
  "options": [
   {
    "text": "ทวนข้อบ่งใช้และสาธิตวิธีใช้แต่ละรูปแบบตามฉลากที่ได้รับ",
    "rationale": "แผ่นแปะออกฤทธิ์ต่อเนื่อง ส่วนหมากฝรั่งใช้บรรเทาความอยากตามคำแนะนำของผลิตภัณฑ์ การสาธิตวิธีเคี้ยวแล้วพักช่วยให้ใช้รูปแบบหลังได้ถูกต้อง"
   },
   {
    "text": "สรุปว่าเลิกไม่ได้เพราะเคยสูบซ้ำ",
    "rationale": "ข้อมูลการกลับไปสูบช่วยปรับแผนครั้งใหม่ได้"
   },
   {
    "text": "สอนแผ่นแปะและหมากฝรั่งด้วยวิธีเดียวกัน",
    "rationale": "วิธีใช้ ระยะเวลาออกฤทธิ์ และการจัดการอาการอยากสูบของแต่ละรูปแบบต่างกัน"
   },
   {
    "text": "เลือกผลิตภัณฑ์โดยไม่ทวนวิธีใช้",
    "rationale": "นิโคตินรูปแบบต่างกันออกฤทธิ์และมีวิธีใช้ต่างกัน"
   }
  ],
  "correct": 0,
  "clinicalNote": "แผ่นแปะออกฤทธิ์ต่อเนื่อง ส่วนหมากฝรั่งใช้บรรเทาความอยากตามคำแนะนำของผลิตภัณฑ์ การสาธิตวิธีเคี้ยวแล้วพักช่วยให้ใช้รูปแบบหลังได้ถูกต้อง",
  "issues": [],
  "independentApproval": false
 },
 "ple-09-10": {
  "id": "ple-09-10",
  "sourceId": "ple",
  "title": "กลับมาวางแผนเลิกบุหรี่หลังเคยไม่สำเร็จ",
  "pages": "188",
  "topic": "ระบบประสาทและจิตเวช",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 9 ระบบประสาทและจิตเวช · ข้อ 21",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "WHO · Clinical treatment guideline for tobacco cessation in adults",
    "locator": "Recommendations for behavioural support and pharmacotherapy; combining behavioural and pharmacological treatments",
    "url": "https://www.who.int/publications/i/item/9789240096431"
   },
   {
    "title": "CDC · How to Use Quit Smoking Medicines",
    "locator": "Nicotine patch and nicotine gum — product-specific instructions for use",
    "url": "https://www.cdc.gov/tobacco/campaign/tips/quit-smoking/quit-smoking-medications/how-to-use-quit-smoking-medicines/"
   }
  ],
  "key": "ple-09-10",
  "prompt": "ผู้เคยเลิกได้ชั่วคราวต้องการลองอีกครั้ง ควรถามอะไรเพื่อปรับแผน",
  "options": [
   {
    "text": "เริ่มแผนเดิมทั้งหมดโดยไม่ถามว่าอะไรนำไปสู่การสูบซ้ำ",
    "rationale": "การรู้ช่วงเวลา สิ่งกระตุ้น และอุปสรรคช่วยเลือกการสนับสนุนเฉพาะราย"
   },
   {
    "text": "ถามวิธีที่เคยใช้ เหตุที่สูบซ้ำ และร่วมวางแผนการสนับสนุนกับยาเมื่อเหมาะสม",
    "rationale": "การทบทวนสถานการณ์ที่ทำให้กลับไปสูบช่วยเลือกการสนับสนุนที่ทำได้จริง และหารือว่าแผนครั้งใหม่จะใช้การปรึกษาร่วมกับยาหรือไม่"
   },
   {
    "text": "เลือกผลิตภัณฑ์โดยไม่ทวนวิธีใช้",
    "rationale": "นิโคตินรูปแบบต่างกันออกฤทธิ์และมีวิธีใช้ต่างกัน"
   },
   {
    "text": "กำหนดแผนจากอายุบุหรี่มวนแรกอย่างเดียว",
    "rationale": "ไม่บอกการสูบในปัจจุบันและอุปสรรคของผู้รับบริการ"
   }
  ],
  "correct": 1,
  "clinicalNote": "การทบทวนสถานการณ์ที่ทำให้กลับไปสูบช่วยเลือกการสนับสนุนที่ทำได้จริง และหารือว่าแผนครั้งใหม่จะใช้การปรึกษาร่วมกับยาหรือไม่",
  "issues": [],
  "independentApproval": false
 },
 "ple-09-11": {
  "id": "ple-09-11",
  "sourceId": "ple",
  "title": "เลิกบุหรี่ในผู้มีโรคร่วม",
  "pages": "188",
  "topic": "ระบบประสาทและจิตเวช",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 9 ระบบประสาทและจิตเวช · ข้อ 22–23",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "WHO · Clinical treatment guideline for tobacco cessation in adults",
    "locator": "Recommendations for behavioural support and pharmacotherapy; combining behavioural and pharmacological treatments",
    "url": "https://www.who.int/publications/i/item/9789240096431"
   },
   {
    "title": "CDC · How to Use Quit Smoking Medicines",
    "locator": "Nicotine patch and nicotine gum — product-specific instructions for use",
    "url": "https://www.cdc.gov/tobacco/campaign/tips/quit-smoking/quit-smoking-medications/how-to-use-quit-smoking-medicines/"
   }
  ],
  "key": "ple-09-11",
  "prompt": "ผู้ตั้งใจเลิกสูบมียาประจำและกังวลเรื่องผลข้างเคียง ควรนำข้อมูลใดมาใช้",
  "options": [
   {
    "text": "ทบทวนโรคร่วมและยาเดิมก่อนเปรียบเทียบทางเลือกด้วยกัน",
    "rationale": "การช่วยเลิกสูบเลือกได้หลายวิธี ประวัติยาเดิม โรคร่วม ผลไม่พึงประสงค์ที่กังวล และความต้องการเป็นข้อมูลประกอบการเลือกวิธีให้เหมาะกับแต่ละคน"
   },
   {
    "text": "กำหนดแผนจากอายุบุหรี่มวนแรกอย่างเดียว",
    "rationale": "ไม่บอกการสูบในปัจจุบันและอุปสรรคของผู้รับบริการ"
   },
   {
    "text": "พิจารณาเพียงจำนวนมวนแล้วเลือกยาช่วยเลิกทันที",
    "rationale": "โรคร่วม ยาเดิม ความชอบและสิ่งที่เคยลองอาจทำให้ทางเลือกต่างกัน"
   },
   {
    "text": "สรุปว่าเลิกไม่ได้เพราะเคยสูบซ้ำ",
    "rationale": "ข้อมูลการกลับไปสูบช่วยปรับแผนครั้งใหม่ได้"
   }
  ],
  "correct": 0,
  "clinicalNote": "การช่วยเลิกสูบเลือกได้หลายวิธี ประวัติยาเดิม โรคร่วม ผลไม่พึงประสงค์ที่กังวล และความต้องการเป็นข้อมูลประกอบการเลือกวิธีให้เหมาะกับแต่ละคน",
  "issues": [],
  "independentApproval": false
 },
 "ple-09-12": {
  "id": "ple-09-12",
  "sourceId": "ple",
  "title": "ความวิตกกังวลที่ส่งผลต่อชีวิต",
  "pages": "189",
  "topic": "ระบบประสาทและจิตเวช",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 9 ระบบประสาทและจิตเวช · ข้อ 24",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG113 · Generalised anxiety disorder and panic disorder in adults",
    "locator": "1.2 Stepped care for people with GAD — Step 1 identification and comprehensive assessment of distress, function and comorbidities",
    "url": "https://www.nice.org.uk/guidance/cg113/chapter/Recommendations"
   }
  ],
  "key": "ple-09-12",
  "prompt": "ผู้รับบริการเล่าว่ากังวลต่อเนื่องและนอนแย่ลงจนทำงานไม่ได้ ควรประเมินอะไร",
  "options": [
   {
    "text": "ประเมินผลกระทบต่อชีวิต อารมณ์และความปลอดภัย แล้วหารือการส่งต่อ",
    "rationale": "ผลกระทบต่องานและการนอนเป็นส่วนหนึ่งของการประเมินความรุนแรง ควรถามปัญหาร่วมและความปลอดภัยเพื่อกำหนดความเร่งด่วนในการดูแล"
   },
   {
    "text": "สรุปจากความกังวลเพียงครั้งเดียวว่าเป็นโรคเฉพาะและจ่ายยาทันที",
    "rationale": "ต้องประเมินความต่อเนื่อง ความทุกข์ การทำหน้าที่ ภาวะร่วม และความปลอดภัยก่อน"
   },
   {
    "text": "รอคะแนนแบบประเมินสูงก่อนถามความปลอดภัย",
    "rationale": "ข้อกังวลหรืออาการเปลี่ยนแปลงอาจต้องประเมินแม้ยังไม่มีแบบประเมินครบ"
   },
   {
    "text": "เทียบกับประสบการณ์คนอื่นเพื่อเลือกยาด้วยตนเอง",
    "rationale": "แผนรักษาขึ้นกับสาเหตุ โรคร่วม ความต้องการและการตอบสนองรายบุคคล"
   }
  ],
  "correct": 0,
  "clinicalNote": "ผลกระทบต่องานและการนอนเป็นส่วนหนึ่งของการประเมินความรุนแรง ควรถามปัญหาร่วมและความปลอดภัยเพื่อกำหนดความเร่งด่วนในการดูแล",
  "issues": [],
  "independentApproval": false
 },
 "ple-09-13": {
  "id": "ple-09-13",
  "sourceId": "ple",
  "title": "นอนไม่หลับช่วงมีความเครียด",
  "pages": "189",
  "topic": "ระบบประสาทและจิตเวช",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 9 ระบบประสาทและจิตเวช · ข้อ 25–26",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Insomnia",
    "locator": "Symptoms of insomnia; What causes insomnia? — daytime effects, caffeine, alcohol, medicines and other conditions",
    "url": "https://www.nhs.uk/conditions/insomnia/"
   }
  ],
  "key": "ple-09-13",
  "prompt": "ผู้หลับยากขอรับยานอนหลับเดิมต่อเนื่อง ควรเก็บข้อมูลใดก่อน",
  "options": [
   {
    "text": "ถามรูปแบบการนอน สิ่งกระตุ้น ผลกระทบกลางวัน และยาที่ใช้",
    "rationale": "เวลาเข้านอนและตื่น การงีบ คาเฟอีน แอลกอฮอล์ และยาบางชนิดมีผลต่อการนอน การถามความง่วงหรือสมาธิในเวลากลางวันช่วยเห็นผลกระทบจริง"
   },
   {
    "text": "ตัดสินจากคืนที่นอนแย่ที่สุดคืนเดียว",
    "rationale": "ไม่สะท้อนรูปแบบต่อเนื่องหรือปัจจัยแวดล้อม"
   },
   {
    "text": "ใช้เวลาที่เข้านอนเพียงค่าเดียววินิจฉัยปัญหาการนอน",
    "rationale": "เวลาหลับจริง การตื่นกลางคืน พฤติกรรมและผลกระทบกลางวันเป็นข้อมูลคนละส่วน"
   },
   {
    "text": "ต่อยานอนหลับทุกครั้งที่รายงานว่านอนน้อย",
    "rationale": "การต่อยาโดยไม่ประเมินอาจพลาดสาเหตุและผลไม่พึงประสงค์"
   }
  ],
  "correct": 0,
  "clinicalNote": "เวลาเข้านอนและตื่น การงีบ คาเฟอีน แอลกอฮอล์ และยาบางชนิดมีผลต่อการนอน การถามความง่วงหรือสมาธิในเวลากลางวันช่วยเห็นผลกระทบจริง",
  "issues": [],
  "independentApproval": false
 },
 "ple-09-14": {
  "id": "ple-09-14",
  "sourceId": "ple",
  "title": "ทุกข์หลังผ่านเหตุการณ์สะเทือนใจ",
  "pages": "190",
  "topic": "ระบบประสาทและจิตเวช",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 9 ระบบประสาทและจิตเวช · ข้อ 27",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG116 · Post-traumatic stress disorder",
    "locator": "1.1.3 Recognition of PTSD; Assessment and coordination of care — risk and functional impairment",
    "url": "https://www.nice.org.uk/guidance/ng116/chapter/recommendations"
   }
  ],
  "key": "ple-09-14",
  "prompt": "ผู้ประสบเหตุมีฝันร้าย หลีกเลี่ยงกิจกรรมและอารมณ์แย่ต่อเนื่อง ควรดำเนินการอย่างไร",
  "options": [
   {
    "text": "ใช้จำนวนชั่วโมงนอนเพียงตัวเดียวตัดสินความรุนแรง",
    "rationale": "ผลกระทบด้านอารมณ์ การทำงาน และความเสี่ยงต่อความปลอดภัยสำคัญด้วย"
   },
   {
    "text": "ประเมินความปลอดภัยและผลกระทบ แล้วประสานการประเมินสุขภาพจิตอย่างเหมาะสม",
    "rationale": "ถามการระลึกเหตุซ้ำ การหลีกเลี่ยงและผลกระทบต่อการใช้ชีวิตอย่างเคารพความพร้อมของผู้รับบริการ ตรวจความปลอดภัยและจัดให้ประเมินต่อโดยไม่สรุปวินิจฉัยจากอาการเดียว"
   },
   {
    "text": "รอคะแนนแบบประเมินสูงก่อนถามความปลอดภัย",
    "rationale": "ข้อกังวลหรืออาการเปลี่ยนแปลงอาจต้องประเมินแม้ยังไม่มีแบบประเมินครบ"
   },
   {
    "text": "ให้เล่ารายละเอียดเหตุการณ์ทั้งหมดทันทีโดยไม่ประเมินความพร้อม",
    "rationale": "การดูแลที่คำนึงถึงความบอบช้ำต้องเคารพความพร้อมและประเมินความปลอดภัยก่อนส่งต่อ"
   }
  ],
  "correct": 1,
  "clinicalNote": "ถามการระลึกเหตุซ้ำ การหลีกเลี่ยงและผลกระทบต่อการใช้ชีวิตอย่างเคารพความพร้อมของผู้รับบริการ ตรวจความปลอดภัยและจัดให้ประเมินต่อโดยไม่สรุปวินิจฉัยจากอาการเดียว",
  "issues": [],
  "independentApproval": false
 },
 "ple-09-15": {
  "id": "ple-09-15",
  "sourceId": "ple",
  "title": "ความกังวลกับยาที่ทำให้ง่วง",
  "pages": "191",
  "topic": "ระบบประสาทและจิตเวช",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 9 ระบบประสาทและจิตเวช · ข้อ 31–32",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "US FDA · Some Medicines and Driving Don’t Mix",
    "locator": "Which medicines can affect driving? — sedatives and antihistamines",
    "url": "https://www.fda.gov/consumers/consumer-updates/some-medicines-and-driving-dont-mix"
   },
   {
    "title": "NICE NG5 · Medicines optimisation",
    "locator": "1.2 Medicines-related communication systems and 1.3 Medicines reconciliation — current medicine name, strength, form, dose, timing and frequency",
    "url": "https://www.nice.org.uk/guidance/ng5/chapter/recommendations"
   }
  ],
  "key": "ple-09-15",
  "prompt": "ผู้กังวลก่อนงานสำคัญจะหยิบยากล่อมประสาทของเพื่อนมาใช้ ข้อมูลใดควรทวน",
  "options": [
   {
    "text": "ให้ผู้รับบริการเลือกใบที่คุ้นเคยเอง",
    "rationale": "ความคุ้นเคยไม่ยืนยันเจตนาผู้สั่งหรือว่ายาที่ขัดกันปลอดภัย"
   },
   {
    "text": "ยืมยากล่อมประสาทชนิดเดิมของเพื่อนแล้วขับรถได้ทันที",
    "rationale": "การง่วงและความบกพร่องทางการขับขี่แตกต่างตามตัวยา ส่วนยาที่ไม่ได้สั่งให้บุคคลนี้ไม่มีข้อมูลความเหมาะสม"
   },
   {
    "text": "ใช้ใบยาที่มีจำนวนรายการมากกว่าเป็นหลัก",
    "rationale": "จำนวนรายการไม่แสดงว่าคำสั่งนั้นเป็นเวอร์ชันล่าสุดหรือเป็นยาที่ใช้จริง"
   },
   {
    "text": "หลีกเลี่ยงใช้ยาของผู้อื่น ทบทวนยาร่วมและความเสี่ยงต่อการขับรถ แล้วหารือทางเลือกกับผู้รักษา",
    "rationale": "ยากล่อมประสาทอาจทำให้ง่วงและตอบสนองช้าลง การใช้ร่วมกับแอลกอฮอล์หรือยาอื่นอาจเพิ่มความเสี่ยง ควรหารือปัญหากับผู้รักษา"
   }
  ],
  "correct": 3,
  "clinicalNote": "ยากล่อมประสาทอาจทำให้ง่วงและตอบสนองช้าลง การใช้ร่วมกับแอลกอฮอล์หรือยาอื่นอาจเพิ่มความเสี่ยง ควรหารือปัญหากับผู้รักษา",
  "issues": [],
  "independentApproval": false
 },
 "ple-09-16": {
  "id": "ple-09-16",
  "sourceId": "ple",
  "title": "ติดตามความปลอดภัยหลังเริ่มยาต้านซึมเศร้า",
  "pages": "191–192",
  "topic": "ระบบประสาทและจิตเวช",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 9 ระบบประสาทและจิตเวช · ข้อ 33–38",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG222 · Depression in adults: treatment and management",
    "locator": "1.2 Recognition and assessment — functional impairment, course, risk assessment and suicide risk",
    "url": "https://www.nice.org.uk/guidance/ng222/resources/depression-in-adults-treatment-and-management-pdf-66143832307909#page=10"
   }
  ],
  "key": "ple-09-16",
  "prompt": "ผู้เริ่มยาต้านซึมเศร้าไม่นานนอนแย่ลงและรู้สึกว่าอารมณ์เปลี่ยน ควรประเมินเรื่องใด",
  "options": [
   {
    "text": "รอจนครบระยะรักษาก่อนถามความคิดทำร้ายตนเอง",
    "rationale": "อารมณ์หรือการนอนที่เปลี่ยนหลังเริ่มยาอาจต้องประเมินความปลอดภัยและจัดติดตามเร็วกว่านัดเดิม"
   },
   {
    "text": "เทียบกับประสบการณ์คนอื่นเพื่อเลือกยาด้วยตนเอง",
    "rationale": "แผนรักษาขึ้นกับสาเหตุ โรคร่วม ความต้องการและการตอบสนองรายบุคคล"
   },
   {
    "text": "ถามอาการตั้งแต่เริ่มยา ความปลอดภัย ความคิดทำร้ายตนเอง และจัดติดตามตามความเสี่ยง",
    "rationale": "ช่วงเริ่มหรือเปลี่ยนยาต้านซึมเศร้าควรถามความกระสับกระส่าย อารมณ์ที่แย่ลงและความคิดทำร้ายตนเองโดยตรง หากมีความเสี่ยงทันทีให้ประสานความช่วยเหลือฉุกเฉิน"
   },
   {
    "text": "ใช้จำนวนชั่วโมงนอนเพียงตัวเดียวตัดสินความรุนแรง",
    "rationale": "ผลกระทบด้านอารมณ์ การทำงาน และความเสี่ยงต่อความปลอดภัยสำคัญด้วย"
   }
  ],
  "correct": 2,
  "clinicalNote": "ช่วงเริ่มหรือเปลี่ยนยาต้านซึมเศร้าควรถามความกระสับกระส่าย อารมณ์ที่แย่ลงและความคิดทำร้ายตนเองโดยตรง หากมีความเสี่ยงทันทีให้ประสานความช่วยเหลือฉุกเฉิน",
  "issues": [],
  "independentApproval": false
 },
 "ple-09-17": {
  "id": "ple-09-17",
  "sourceId": "ple",
  "title": "ภาวะซึมเศร้าที่กินได้น้อยลง",
  "pages": "192–193",
  "topic": "ระบบประสาทและจิตเวช",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 9 ระบบประสาทและจิตเวช · ข้อ 39",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG222 · Depression in adults: treatment and management",
    "locator": "1.2 Recognition and assessment — functional impairment, course, risk assessment and suicide risk",
    "url": "https://www.nice.org.uk/guidance/ng222/resources/depression-in-adults-treatment-and-management-pdf-66143832307909#page=10"
   },
   {
    "title": "NHLBI · Anemia: Diagnosis",
    "locator": "Medical history, complete blood count and additional tests to establish cause",
    "url": "https://www.nhlbi.nih.gov/health/anemia/diagnosis"
   }
  ],
  "key": "ple-09-17",
  "prompt": "ผู้รับบริการไม่มีแรงทำกิจวัตรและรับประทานอาหารได้น้อยลงต่อเนื่อง ควรเก็บอะไร",
  "options": [
   {
    "text": "บันทึกน้ำหนักเพียงค่าเดียวแล้วสรุปภาวะซึมเศร้า",
    "rationale": "น้ำหนักเป็นเพียงส่วนหนึ่ง ต้องประเมินอารมณ์ การทำกิจวัตร และความปลอดภัยประกอบ"
   },
   {
    "text": "รอคะแนนแบบประเมินสูงก่อนถามความปลอดภัย",
    "rationale": "ข้อกังวลหรืออาการเปลี่ยนแปลงอาจต้องประเมินแม้ยังไม่มีแบบประเมินครบ"
   },
   {
    "text": "ประเมินการทำหน้าที่ น้ำหนัก อารมณ์ และความปลอดภัยก่อนเสนอแผนร่วมกัน",
    "rationale": "การทำหน้าที่และการกินที่แย่ลงอาจเกิดได้จากปัญหาอารมณ์หรือโรคทางกาย ควรสอบถามน้ำหนัก อาการอื่นและความปลอดภัยก่อนวางแผนประเมินร่วมกัน"
   },
   {
    "text": "ใช้จำนวนชั่วโมงนอนเพียงตัวเดียวตัดสินความรุนแรง",
    "rationale": "ผลกระทบด้านอารมณ์ การทำงาน และความเสี่ยงต่อความปลอดภัยสำคัญด้วย"
   }
  ],
  "correct": 2,
  "clinicalNote": "การทำหน้าที่และการกินที่แย่ลงอาจเกิดได้จากปัญหาอารมณ์หรือโรคทางกาย ควรสอบถามน้ำหนัก อาการอื่นและความปลอดภัยก่อนวางแผนประเมินร่วมกัน",
  "issues": [],
  "independentApproval": false
 },
 "ple-09-18": {
  "id": "ple-09-18",
  "sourceId": "ple",
  "title": "ภาวะซึมเศร้าหลังเหตุการณ์หัวใจ",
  "pages": "193",
  "topic": "ระบบประสาทและจิตเวช",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 9 ระบบประสาทและจิตเวช · ข้อ 40",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS Specialist Pharmacy Service · Choosing an antidepressant for people with coronary heart disease",
    "locator": "General considerations; preferred antidepressants — cardiovascular effects and medicines-related risks",
    "url": "https://sps.nhs.uk/articles/choosing-an-antidepressant-for-people-with-coronary-heart-disease/"
   }
  ],
  "key": "ple-09-18",
  "prompt": "ทีมจะเลือกยาต้านซึมเศร้าให้ผู้มีประวัติโรคหลอดเลือดหัวใจและใช้ยาหลายรายการ ควรทบทวนข้อมูลใด",
  "options": [
   {
    "text": "รอคะแนนแบบประเมินสูงก่อนถามความปลอดภัย",
    "rationale": "ข้อกังวลหรืออาการเปลี่ยนแปลงอาจต้องประเมินแม้ยังไม่มีแบบประเมินครบ"
   },
   {
    "text": "ทบทวนภาวะหัวใจ อันตรกิริยา ยาเดิม และความต้องการของผู้รับบริการ",
    "rationale": "ในโรคหลอดเลือดหัวใจ ยาต้านซึมเศร้าบางชนิดมีผลต่อจังหวะหรือการนำไฟฟ้าหัวใจ และบางชนิดเพิ่มความเสี่ยงเลือดออกเมื่อใช้ร่วมกับยาต้านเกล็ดเลือด"
   },
   {
    "text": "เทียบกับประสบการณ์คนอื่นเพื่อเลือกยาด้วยตนเอง",
    "rationale": "แผนรักษาขึ้นกับสาเหตุ โรคร่วม ความต้องการและการตอบสนองรายบุคคล"
   },
   {
    "text": "เลือกยาต้านซึมเศร้าจากความชอบของผู้สั่งเพียงอย่างเดียว",
    "rationale": "ภาวะหัวใจ ยาร่วมและความต้องการของผู้รับบริการมีผลต่อความเหมาะสม"
   }
  ],
  "correct": 1,
  "clinicalNote": "ในโรคหลอดเลือดหัวใจ ยาต้านซึมเศร้าบางชนิดมีผลต่อจังหวะหรือการนำไฟฟ้าหัวใจ และบางชนิดเพิ่มความเสี่ยงเลือดออกเมื่อใช้ร่วมกับยาต้านเกล็ดเลือด",
  "issues": [],
  "independentApproval": false
 },
 "ple-09-19": {
  "id": "ple-09-19",
  "sourceId": "ple",
  "title": "ยากดประสาทหลายชนิด",
  "pages": "187",
  "topic": "ระบบประสาทและจิตเวช",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 9 ระบบประสาทและจิตเวช · ข้อ 16",
  "status": "needs-review",
  "verification": "needs-review",
  "refs": [
   {
    "title": "NHS · Poisoning",
    "locator": "Immediate action required — loss of consciousness or breathing difficulty after possible exposure",
    "url": "https://www.nhs.uk/conditions/Poisoning/"
   },
   {
    "title": "CDC · What to Do If You Think Someone Is Overdosing",
    "locator": "Steps to respond to suspected opioid overdose — emergency services, naloxone and breathing support",
    "url": "https://www.cdc.gov/stop-overdose/response/index.html"
   }
  ],
  "key": "ple-09-19",
  "prompt": "ผู้ใช้ยานอนหลับถูกพบว่าไม่รู้สึกตัวและหายใจช้า ไม่ทราบชนิดยาที่ได้รับทั้งหมด ควรทำอันดับแรก",
  "options": [
   {
    "text": "รอให้ผู้ได้รับยาสามารถตอบชื่อยาได้เองก่อนขอความช่วยเหลือ",
    "rationale": "อาการไม่รู้สึกตัวร่วมกับหายใจช้าเป็นอันตรายก่อนจะทราบชนิดยา"
   },
   {
    "text": "รอให้ตื่นแล้วถามปริมาณยาก่อนโทรขอความช่วยเหลือ",
    "rationale": "เมื่อหายใจไม่พอ การรออาจเกิดอันตรายรุนแรง"
   },
   {
    "text": "เปิดระบบฉุกเฉินและแจ้งสิ่งที่ทราบกับทีมโดยไม่ชะลอเพื่อระบุชื่อยาทุกตัว",
    "rationale": "การเว้นกุญแจคำตอบไว้ทำให้ผู้ตรวจสอบสามารถทวนข้อมูลตั้งต้นและเอกสารเฉพาะได้ก่อนนำชุดนี้ไปใช้ให้คะแนน"
   },
   {
    "text": "ให้ดื่มน้ำเพื่อให้ร่างกายขับยา",
    "rationale": "ผู้ไม่รู้สึกตัวเสี่ยงสำลักและการดื่มน้ำไม่กลับภาวะกดหายใจ"
   }
  ],
  "correct": null,
  "clinicalNote": "เมื่อไม่ตอบสนองหรือหายใจผิดปกติ ให้เรียกทีมฉุกเฉินและช่วยหายใจตามการฝึกทันที แนวทาง naloxone ใช้เมื่อสงสัยโอปิออยด์ การระบุสารจากข้อมูลเท่านี้ยังทำไม่ได้",
  "issues": [
   "ระงับการให้คะแนน ต้องทวนภาพ ข้อมูลตั้งต้น หรือหลักฐานเฉพาะก่อนกำหนดกุญแจคำตอบ",
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-10-01": {
  "id": "ple-10-01",
  "sourceId": "ple",
  "title": "รับแจ้งอาการไม่พึงประสงค์จากยาคุม",
  "pages": "208",
  "topic": "นรีเวช",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 10 นรีเวช · ข้อ 1–4",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Mayo Clinic · Combination birth control pills",
    "locator": "When to call your health care provider — clot or vascular warning signs, including new chest pain or shortness of breath",
    "url": "https://www.mayoclinic.org/tests-procedures/combination-birth-control-pills/about/pac-20385282"
   },
   {
    "title": "NICE NG5 · Medicines optimisation",
    "locator": "1.2 Medicines-related communication systems and 1.3 Medicines reconciliation — current medicine name, strength, form, dose, timing and frequency",
    "url": "https://www.nice.org.uk/guidance/ng5/chapter/recommendations"
   }
  ],
  "key": "ple-10-01",
  "prompt": "ผู้ใช้ยาเม็ดคุมกำเนิดชนิดฮอร์โมนรวมซื้อเองโทรมารายงานว่าเกิดอาการผิดปกติ เภสัชกรควรเริ่มประเมินอย่างไร",
  "options": [
   {
    "text": "กรอกว่าแพ้ฮอร์โมนทั้งหมดโดยไม่ระบุชื่อผลิตภัณฑ์",
    "rationale": "คำกว้าง ๆ ไม่พอสำหรับประเมินความสัมพันธ์และอาจทำให้ห้ามยาที่ใช้ได้"
   },
   {
    "text": "ใช้ใบยาที่มีจำนวนรายการมากกว่าเป็นหลัก",
    "rationale": "จำนวนรายการไม่แสดงว่าคำสั่งนั้นเป็นเวอร์ชันล่าสุดหรือเป็นยาที่ใช้จริง"
   },
   {
    "text": "คัดกรองอาการเตือนทันที หากพบให้ส่งฉุกเฉิน พร้อมบันทึกชื่อผลิตภัณฑ์ วันเริ่ม อาการ และยาร่วม",
    "rationale": "ต้องถามอาการเตือนก่อนซักรายละเอียดผลิตภัณฑ์ ผู้ที่เจ็บหน้าอก หอบเฉียบพลันหรือมีอาการทางระบบประสาทใหม่ต้องประเมินฉุกเฉิน"
   },
   {
    "text": "จัดรายการจากชื่อการค้าที่จำได้เท่านั้น",
    "rationale": "ชื่อคล้ายกันอาจเป็นคนละตัวยาหรือความแรงและชื่อเดียวกันอาจมีหลายรูปแบบ"
   }
  ],
  "correct": 2,
  "clinicalNote": "ต้องถามอาการเตือนก่อนซักรายละเอียดผลิตภัณฑ์ ผู้ที่เจ็บหน้าอก หอบเฉียบพลันหรือมีอาการทางระบบประสาทใหม่ต้องประเมินฉุกเฉิน",
  "issues": [],
  "independentApproval": false
 },
 "ple-10-02": {
  "id": "ple-10-02",
  "sourceId": "ple",
  "title": "อาการช่วงเปลี่ยนผ่านสู่หมดประจำเดือน",
  "pages": "209–211",
  "topic": "นรีเวช",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 10 นรีเวช · ข้อ 5–15",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG23 · Menopause: identification and management",
    "locator": "Individualised care; benefits and risks of HRT; Starting and stopping HRT; Reviewing treatment",
    "url": "https://www.nice.org.uk/guidance/ng23/chapter/recommendations"
   }
  ],
  "key": "ple-10-02",
  "prompt": "ผู้หญิงมีอาการรบกวนชีวิตและถามถึงฮอร์โมนทดแทน ควรคุยเรื่องอะไร",
  "options": [
   {
    "text": "เปลี่ยนขนาดตามอาการวันเดียวโดยไม่ทวนยาร่วม",
    "rationale": "อาการใหม่อาจมีสาเหตุอื่นและต้องประเมินความปลอดภัย"
   },
   {
    "text": "เริ่มฮอร์โมนจากอายุเพียงอย่างเดียวโดยไม่ถามเป้าหมายการรักษา",
    "rationale": "ความรุนแรงของอาการ ประวัติสุขภาพและความต้องการกำหนดว่าสมดุลประโยชน์ความเสี่ยงเหมาะหรือไม่"
   },
   {
    "text": "ทบทวนอาการ เป้าหมาย ประวัติสุขภาพ และประโยชน์กับความเสี่ยงเฉพาะราย",
    "rationale": "ประโยชน์และความเสี่ยงของฮอร์โมนขึ้นกับอาการ ภาวะสุขภาพ และรูปแบบการให้ยา ประวัติการมีมดลูกและความเสี่ยงลิ่มเลือดมีผลต่อการหารือทางเลือก"
   },
   {
    "text": "เลือกฮอร์โมนจากขนาดที่เพื่อนใช้ได้ผล",
    "rationale": "ไม่ยืนยันความเหมาะสมกับประวัติสุขภาพหรือสูตรเดิมของบุคคลนี้"
   }
  ],
  "correct": 2,
  "clinicalNote": "ประโยชน์และความเสี่ยงของฮอร์โมนขึ้นกับอาการ ภาวะสุขภาพ และรูปแบบการให้ยา ประวัติการมีมดลูกและความเสี่ยงลิ่มเลือดมีผลต่อการหารือทางเลือก",
  "issues": [],
  "independentApproval": false
 },
 "ple-10-03": {
  "id": "ple-10-03",
  "sourceId": "ple",
  "title": "ปวดประจำเดือนกระทบกิจวัตร",
  "pages": "211–212",
  "topic": "นรีเวช",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 10 นรีเวช · ข้อ 16–20",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Period pain",
    "locator": "Urgent advice — severe or worse-than-usual pain; when to see a GP for heavier or more painful periods",
    "url": "https://www.nhs.uk/symptoms/period-pain/"
   }
  ],
  "key": "ple-10-03",
  "prompt": "ผู้มีอาการปวดประจำเดือนมากขึ้นจนหยุดงานบ่อย ควรทบทวนเมื่อใดควรส่งต่ออย่างไร",
  "options": [
   {
    "text": "ถามความรุนแรง การเปลี่ยนแปลงจากเดิม และการตอบสนองต่อการบรรเทาเพื่อส่งประเมิน",
    "rationale": "อาการปวดแย่ลงหรือทำกิจวัตรไม่ได้สมควรได้รับการประเมิน หากปวดรุนแรงกว่าปกติและการบรรเทาที่ใช้ไม่ได้ผล ควรขอรับการประเมินเร่งด่วน"
   },
   {
    "text": "ใช้วันที่เริ่มมีประจำเดือนครั้งแรกเท่านั้นเป็นเกณฑ์ส่งต่อ",
    "rationale": "การเปลี่ยนแปลงจากเดิมและผลต่อกิจวัตรมีความสำคัญต่อการหาสาเหตุรอง"
   },
   {
    "text": "ยืนยันว่าเป็นอาการปกติจากอายุเท่านั้น",
    "rationale": "อายุไม่ตัดภาวะที่ทำให้ปวดประจำเดือนมากขึ้น"
   },
   {
    "text": "ถามเฉพาะว่าประจำเดือนมาตรงวันหรือไม่",
    "rationale": "ยังพลาดลักษณะความปวด ปริมาณเลือดและอาการร่วม"
   }
  ],
  "correct": 0,
  "clinicalNote": "อาการปวดแย่ลงหรือทำกิจวัตรไม่ได้สมควรได้รับการประเมิน หากปวดรุนแรงกว่าปกติและการบรรเทาที่ใช้ไม่ได้ผล ควรขอรับการประเมินเร่งด่วน",
  "issues": [],
  "independentApproval": false
 },
 "ple-10-04": {
  "id": "ple-10-04",
  "sourceId": "ple",
  "title": "ขอใช้ยาแก้ปวดหลายตัวในรอบเดือน",
  "pages": "213–214",
  "topic": "นรีเวช",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 10 นรีเวช · ข้อ 21–26",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG5 · Medicines optimisation",
    "locator": "1.2 Medicines-related communication systems and 1.3 Medicines reconciliation — current medicine name, strength, form, dose, timing and frequency",
    "url": "https://www.nice.org.uk/guidance/ng5/chapter/recommendations"
   },
   {
    "title": "NHS · Ibuprofen for adults",
    "locator": "Taking ibuprofen with other medicines — other NSAIDs and increased ulcer risk",
    "url": "https://www.nhs.uk/medicines/ibuprofen-for-adults/"
   }
  ],
  "key": "ple-10-04",
  "prompt": "ผู้มีอาการปวดประจำเดือนกำลังจะซื้อยาเพิ่มแต่จำชื่อยาที่รับประทานไปไม่ได้ ควรทำอะไร",
  "options": [
   {
    "text": "เลือกยาคนละยี่ห้อแล้วสรุปว่าตัวยาไม่ซ้ำ",
    "rationale": "ชื่อการค้าต่างกันยังอาจมีตัวยาเดียวกันหรือยากลุ่มเดียวกัน"
   },
   {
    "text": "ตรวจชื่อสามัญ ขนาด และเวลาที่รับประทานล่าสุดก่อนแนะนำยาต่อ",
    "rationale": "ตรวจว่าตัวยาที่รับไปแล้วเป็น NSAID หรือส่วนผสมในยาสูตรผสมหรือไม่ การใช้ NSAID สองชนิดพร้อมกันเพิ่มโอกาสเกิดผลเสีย เช่น แผลในทางเดินอาหาร"
   },
   {
    "text": "ใช้ใบยาที่มีจำนวนรายการมากกว่าเป็นหลัก",
    "rationale": "จำนวนรายการไม่แสดงว่าคำสั่งนั้นเป็นเวอร์ชันล่าสุดหรือเป็นยาที่ใช้จริง"
   },
   {
    "text": "จัดรายการจากชื่อการค้าที่จำได้เท่านั้น",
    "rationale": "ชื่อคล้ายกันอาจเป็นคนละตัวยาหรือความแรงและชื่อเดียวกันอาจมีหลายรูปแบบ"
   }
  ],
  "correct": 1,
  "clinicalNote": "ตรวจว่าตัวยาที่รับไปแล้วเป็น NSAID หรือส่วนผสมในยาสูตรผสมหรือไม่ การใช้ NSAID สองชนิดพร้อมกันเพิ่มโอกาสเกิดผลเสีย เช่น แผลในทางเดินอาหาร",
  "issues": [],
  "independentApproval": false
 },
 "ple-10-05": {
  "id": "ple-10-05",
  "sourceId": "ple",
  "title": "คุมกำเนิดฉุกเฉินและแผนระยะยาว",
  "pages": "214–216",
  "topic": "นรีเวช",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 10 นรีเวช · ข้อ 27–30",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "CDC · US Selected Practice Recommendations: Emergency contraception",
    "locator": "Timing; use of regular contraception after emergency contraceptive pills",
    "url": "https://www.cdc.gov/contraception/hcp/usspr/emergency-contraception.html"
   }
  ],
  "key": "ple-10-05",
  "prompt": "ผู้รับบริการมาปรึกษาหลังมีเพศสัมพันธ์โดยไม่ได้ป้องกันและต้องการวิธีคุมต่อเนื่อง ควรเก็บอะไร",
  "options": [
   {
    "text": "นับวันจากวันที่ควรมีประจำเดือนรอบหน้าแทนเวลาที่เกิดเหตุ",
    "rationale": "การเลือกรูปแบบคุมฉุกเฉินอาศัยเวลาหลังสัมผัสจริงและเงื่อนไขเฉพาะราย"
   },
   {
    "text": "ถามเวลาที่เกิดเหตุ วิธีคุมที่ใช้ ยาร่วม และประสานทางเลือกที่เหมาะกับเวลาอย่างรวดเร็ว",
    "rationale": "เวลาหลังมีเพศสัมพันธ์มีผลต่อทางเลือกคุมกำเนิดฉุกเฉิน การเริ่มวิธีคุมกำเนิดต่อเนื่องต้องสัมพันธ์กับชนิดของวิธีฉุกเฉินที่เลือก"
   },
   {
    "text": "กำหนดทางเลือกจากวันรอบเดือนโดยไม่ถามเวลาสัมผัส",
    "rationale": "วันของรอบเดือนไม่ยืนยันช่วงเวลาหลังเหตุที่เกิดจริง"
   },
   {
    "text": "ถือว่าการใช้ครั้งนี้คุมได้ตลอดเดือน",
    "rationale": "วิธีฉุกเฉินไม่ทดแทนการวางแผนคุมต่อเนื่อง"
   }
  ],
  "correct": 1,
  "clinicalNote": "เวลาหลังมีเพศสัมพันธ์มีผลต่อทางเลือกคุมกำเนิดฉุกเฉิน การเริ่มวิธีคุมกำเนิดต่อเนื่องต้องสัมพันธ์กับชนิดของวิธีฉุกเฉินที่เลือก",
  "issues": [],
  "independentApproval": false
 },
 "ple-10-06": {
  "id": "ple-10-06",
  "sourceId": "ple",
  "title": "ประเมินซ้ำเมื่อใช้ฮอร์โมนทดแทน",
  "pages": "216–218",
  "topic": "นรีเวช",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 10 นรีเวช · ข้อ 31–35",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG23 · Menopause: identification and management",
    "locator": "Individualised care; benefits and risks of HRT; Starting and stopping HRT; Reviewing treatment",
    "url": "https://www.nice.org.uk/guidance/ng23/chapter/recommendations"
   }
  ],
  "key": "ple-10-06",
  "prompt": "ผู้ใช้ฮอร์โมนทดแทนแจ้งอาการใหม่ที่รบกวนชีวิตและอยากปรับเอง ควรทำอย่างไร",
  "options": [
   {
    "text": "เลียนแบบการปรับฮอร์โมนของผู้ใช้รายอื่นที่อายุเท่ากัน",
    "rationale": "สูตรยา ภาวะสุขภาพ รูปแบบอาการ และความเสี่ยงอาจต่างกันแม้อายุเท่ากัน"
   },
   {
    "text": "ทบทวนชนิดยา อาการ และความเสี่ยงร่วมกับผู้รักษาก่อนปรับสูตร",
    "rationale": "ควรทบทวนประสิทธิผล ผลไม่พึงประสงค์ และรูปแบบยาเมื่ออาการเปลี่ยน การมีเลือดออกผิดกำหนดต้องประเมินตามเวลาที่สัมพันธ์กับการเริ่มหรือปรับ HRT และความรุนแรง"
   },
   {
    "text": "ใช้ระดับอายุเป็นเกณฑ์เดียวให้ทุกคนได้สูตรเดียวกัน",
    "rationale": "ผู้มีอายุเท่ากันอาจมีอาการและความเสี่ยงต่างกัน"
   },
   {
    "text": "เปลี่ยนขนาดตามอาการวันเดียวโดยไม่ทวนยาร่วม",
    "rationale": "อาการใหม่อาจมีสาเหตุอื่นและต้องประเมินความปลอดภัย"
   }
  ],
  "correct": 1,
  "clinicalNote": "ควรทบทวนประสิทธิผล ผลไม่พึงประสงค์ และรูปแบบยาเมื่ออาการเปลี่ยน การมีเลือดออกผิดกำหนดต้องประเมินตามเวลาที่สัมพันธ์กับการเริ่มหรือปรับ HRT และความรุนแรง",
  "issues": [],
  "independentApproval": false
 },
 "ple-11-01": {
  "id": "ple-11-01",
  "sourceId": "ple",
  "title": "ยากดภูมิกับยารักษาเกาต์",
  "pages": "226–228",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 1–11 โดยเฉพาะ 3–4",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "DailyMed · IMURAN (azathioprine) label",
    "locator": "Drug Interactions — Use with xanthine oxidase inhibitors; Laboratory Tests — complete blood counts",
    "url": "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=4d62b6e4-a9d4-4818-e063-6394a90aa208"
   }
  ],
  "key": "ple-11-01",
  "prompt": "ผู้ใช้ azathioprine ได้รับใบยาใหม่ที่มี allopurinol ซึ่งยังไม่มีแผนปรับยา ควรทำอะไร",
  "options": [
   {
    "text": "ทวนเฉพาะระดับกรดยูริก",
    "rationale": "การติดตามยาเกาต์อย่างเดียวไม่ประเมินพิษของ thiopurine"
   },
   {
    "text": "ทวนอันตรกิริยาและประสานแพทย์ผู้ดูแลก่อนจ่ายร่วมกัน",
    "rationale": "allopurinol ยับยั้งการกำจัดเมแทบอไลต์ของ azathioprine ผ่าน xanthine oxidase ทำให้เสี่ยงกดไขกระดูก ต้องให้ผู้สั่งยากำหนดแผนปรับยาและติดตามเม็ดเลือดก่อนใช้คู่กัน"
   },
   {
    "text": "เลือกเม็ดคนละสีเพื่อป้องกันปัญหา",
    "rationale": "การจำแนกเม็ดช่วยกันหยิบผิด แต่ไม่ลดอันตรกิริยา"
   },
   {
    "text": "ตรวจเพียงว่าปริมาณ allopurinol อยู่ในกรอบปกติแล้วจ่ายได้",
    "rationale": "ความเสี่ยงกับ azathioprine เกี่ยวกับอันตรกิริยาระหว่างยา ไม่ได้ตัดออกด้วยขนาดปรกติของยาแต่ละรายการ"
   }
  ],
  "correct": 1,
  "clinicalNote": "allopurinol ยับยั้งการกำจัดเมแทบอไลต์ของ azathioprine ผ่าน xanthine oxidase ทำให้เสี่ยงกดไขกระดูก ต้องให้ผู้สั่งยากำหนดแผนปรับยาและติดตามเม็ดเลือดก่อนใช้คู่กัน",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-11-02": {
  "id": "ple-11-02",
  "sourceId": "ple",
  "title": "แพ้ยาต้านการอักเสบ",
  "pages": "228",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "ประเมินและบันทึกประวัติแพ้ยา",
  "sourceUnit": "บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 8",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG183 · Drug allergy: diagnosis and management",
    "locator": "1.2.2–1.2.3 Documentation and sharing information — suspected medicine, reaction, timing and severity",
    "url": "https://www.nice.org.uk/guidance/cg183/resources/drug-allergy-diagnosis-and-management-pdf-35109811020229#page=16"
   }
  ],
  "key": "ple-11-02",
  "prompt": "ผู้รับบริการเล่าว่าเคยมีผื่นจากยาแก้ปวดกลุ่ม NSAIDs และอยากซื้อยาคล้ายกัน ควรขยายประวัติอย่างไร",
  "options": [
   {
    "text": "บันทึกชนิดยาต้นเหตุ เวลา ลักษณะอาการ และยากลุ่มเดียวกันที่เคยรับได้",
    "rationale": "ข้อมูลชื่อยา ระยะห่างจากมื้อยา อาการ และการทนต่อ NSAID ตัวอื่นช่วยประเมินรูปแบบปฏิกิริยา หลีกเลี่ยงให้ทดลองยากลุ่มเดียวกันเอง"
   },
   {
    "text": "ใช้สีหรือรูปทรงเม็ดยาแทนชื่อสาร",
    "rationale": "รูปร่างเปลี่ยนตามผู้ผลิตและระบุยาต้องสงสัยไม่ได้แน่นอน"
   },
   {
    "text": "เลือก NSAID ตัวอื่นจากชื่อกลุ่มโดยไม่ซักประวัติอาการเดิม",
    "rationale": "ต้องแยกผลข้างเคียงและรูปแบบแพ้ยา จึงจะประเมินทางเลือกได้"
   },
   {
    "text": "ลงบันทึกว่าแพ้ยาทุกชนิดในกลุ่มทันที",
    "rationale": "การห้ามทั้งกลุ่มโดยไม่ทราบปฏิกิริยาอาจตัดทางเลือกโดยไม่มีเหตุผล"
   }
  ],
  "correct": 0,
  "clinicalNote": "ข้อมูลชื่อยา ระยะห่างจากมื้อยา อาการ และการทนต่อ NSAID ตัวอื่นช่วยประเมินรูปแบบปฏิกิริยา หลีกเลี่ยงให้ทดลองยากลุ่มเดียวกันเอง",
  "issues": [],
  "independentApproval": false
 },
 "ple-11-03": {
  "id": "ple-11-03",
  "sourceId": "ple",
  "title": "ข้อมูลแพ้ข้ามจากรูปสาร",
  "pages": "234–235",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "ประเมินและบันทึกประวัติแพ้ยา",
  "sourceUnit": "บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 21",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG183 · Drug allergy: diagnosis and management",
    "locator": "1.2.2–1.2.3 Documentation and sharing information — suspected medicine, reaction, timing and severity",
    "url": "https://www.nice.org.uk/guidance/cg183/resources/drug-allergy-diagnosis-and-management-pdf-35109811020229#page=16"
   },
   {
    "title": "CDC · Penicillin Allergy",
    "locator": "Validating penicillin or another β-lactam antibiotic allergy — detailed history, specialist evaluation when appropriate",
    "url": "https://www.cdc.gov/std/treatment-guidelines/penicillin-allergy.htm"
   }
  ],
  "key": "ple-11-03",
  "prompt": "ผู้ให้คำปรึกษาได้รับเพียงรูปโครงสร้างยาและข้อความว่าเคยแพ้ แต่ไม่ทราบอาการ ควรขออะไร",
  "options": [
   {
    "text": "ลงบันทึกว่าแพ้ยาทุกชนิดในกลุ่มทันที",
    "rationale": "การห้ามทั้งกลุ่มโดยไม่ทราบปฏิกิริยาอาจตัดทางเลือกโดยไม่มีเหตุผล"
   },
   {
    "text": "ยืนยันตัวยาและชนิดปฏิกิริยาจากประวัติก่อนประเมินการแพ้ข้าม",
    "rationale": "การคาดการแพ้ข้ามขึ้นกับทั้งยาที่ระบุได้จริงและลักษณะของปฏิกิริยา การเห็นโครงสร้างอย่างเดียวไม่ยืนยันว่าเคยแพ้สารนั้น"
   },
   {
    "text": "ลบการแจ้งแพ้เพราะไม่พบบัตรกระดาษ",
    "rationale": "ควรบันทึกความไม่แน่นอนและสืบประวัติเพิ่มโดยรักษาข้อมูลความปลอดภัยไว้"
   },
   {
    "text": "จับคู่การแพ้ข้ามจากลักษณะภาพโครงสร้างเพียงอย่างเดียว",
    "rationale": "ประวัติอาการและชนิดปฏิกิริยาจำเป็นต่อการประเมินความเสี่ยงรายบุคคล"
   }
  ],
  "correct": 1,
  "clinicalNote": "การคาดการแพ้ข้ามขึ้นกับทั้งยาที่ระบุได้จริงและลักษณะของปฏิกิริยา การเห็นโครงสร้างอย่างเดียวไม่ยืนยันว่าเคยแพ้สารนั้น",
  "issues": [],
  "independentApproval": false
 },
 "ple-11-04": {
  "id": "ple-11-04",
  "sourceId": "ple",
  "title": "สงสัยพาราเซตามอลเกินขนาด",
  "pages": "235",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 22",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "US FDA · Acetaminophen",
    "locator": "Acetaminophen overdose — get medical help or contact Poison Control immediately",
    "url": "https://www.fda.gov/drugs/safe-use-over-counter-pain-relievers-and-fever-reducers/acetaminophen"
   }
  ],
  "key": "ple-11-04",
  "prompt": "ผู้รับบริการพบว่าใช้ผลิตภัณฑ์แก้หวัดกับยาแก้ปวดที่มีพาราเซตามอลซ้ำเกินที่แนะนำ แม้ยังไม่มีอาการ ควรทำอย่างไร",
  "options": [
   {
    "text": "ติดต่อบริการพิษวิทยาหรือบริการฉุกเฉินทันที พร้อมแจ้งชื่อผลิตภัณฑ์ ปริมาณ และเวลา",
    "rationale": "พาราเซตามอลเกินขนาดอาจทำลายตับแม้ช่วงแรกยังรู้สึกปกติ ให้นำฉลากทุกผลิตภัณฑ์และเวลาที่รับยามาช่วยทีมประเมินทันที"
   },
   {
    "text": "บอกว่าพาราเซตามอลไม่น่าเกินเพราะผลิตภัณฑ์หนึ่งเป็นยาหวัด",
    "rationale": "ยาหวัดสูตรผสมอาจมีพาราเซตามอล จึงต้องรวมปริมาณจากทุกผลิตภัณฑ์"
   },
   {
    "text": "นับจำนวนยี่ห้อแทนปริมาณตัวยารวม",
    "rationale": "แต่ละผลิตภัณฑ์มีความแรงและปริมาณพาราเซตามอลต่างกัน"
   },
   {
    "text": "หยุดเฉพาะยาที่ระบุคำว่าแก้ปวดแล้วใช้ยาหวัดต่อ",
    "rationale": "ยาหวัดหลายสูตรยังมีพาราเซตามอลซ้ำ"
   }
  ],
  "correct": 0,
  "clinicalNote": "พาราเซตามอลเกินขนาดอาจทำลายตับแม้ช่วงแรกยังรู้สึกปกติ ให้นำฉลากทุกผลิตภัณฑ์และเวลาที่รับยามาช่วยทีมประเมินทันที",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-11-05": {
  "id": "ple-11-05",
  "sourceId": "ple",
  "title": "ประวัติแพ้เพนิซิลลินก่อนรับยาปฏิชีวนะ",
  "pages": "236",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "ประเมินและบันทึกประวัติแพ้ยา",
  "sourceUnit": "บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 23",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE CG183 · Drug allergy: diagnosis and management",
    "locator": "1.2.2–1.2.3 Documentation and sharing information — suspected medicine, reaction, timing and severity",
    "url": "https://www.nice.org.uk/guidance/cg183/resources/drug-allergy-diagnosis-and-management-pdf-35109811020229#page=16"
   }
  ],
  "key": "ple-11-05",
  "prompt": "ผู้ป่วยมีบัตรแพ้ยาแต่ไม่ได้ระบุอาการ ข้อมูลใดทำให้การส่งต่อใช้ได้จริง",
  "options": [
   {
    "text": "ใช้สีหรือรูปทรงเม็ดยาแทนชื่อสาร",
    "rationale": "รูปร่างเปลี่ยนตามผู้ผลิตและระบุยาต้องสงสัยไม่ได้แน่นอน"
   },
   {
    "text": "ระบุว่าเคยแพ้ยาอินทรีย์โดยไม่ลงชื่อสามัญหรืออาการ",
    "rationale": "ทีมผู้จ่ายไม่สามารถระบุสารต้องสงสัยและระดับความเสี่ยงจากข้อมูลเช่นนั้น"
   },
   {
    "text": "ลงบันทึกว่าแพ้ยาทุกชนิดในกลุ่มทันที",
    "rationale": "การห้ามทั้งกลุ่มโดยไม่ทราบปฏิกิริยาอาจตัดทางเลือกโดยไม่มีเหตุผล"
   },
   {
    "text": "แนบชื่อสามัญและบันทึกลักษณะ เวลา ความรุนแรง รวมถึงการรักษาที่ได้รับ",
    "rationale": "บันทึกด้วยถ้อยคำที่แยกว่าเกิดอาการใดและเมื่อใด รวมทั้งข้อมูลที่ยังยืนยันไม่ได้ เพื่อให้การส่งต่อใช้ประเมินความเสี่ยงได้จริง"
   }
  ],
  "correct": 3,
  "clinicalNote": "บันทึกด้วยถ้อยคำที่แยกว่าเกิดอาการใดและเมื่อใด รวมทั้งข้อมูลที่ยังยืนยันไม่ได้ เพื่อให้การส่งต่อใช้ประเมินความเสี่ยงได้จริง",
  "issues": [],
  "independentApproval": false
 },
 "ple-11-06": {
  "id": "ple-11-06",
  "sourceId": "ple",
  "title": "ภูมิแพ้หลังกวาดฝุ่น",
  "pages": "237",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "ให้คำแนะนำและลดการเกิดซ้ำ",
  "sourceUnit": "บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 24",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Allergic rhinitis",
    "locator": "Causes of allergic rhinitis; How to prevent allergic rhinitis",
    "url": "https://www.nhs.uk/conditions/allergic-rhinitis/"
   }
  ],
  "key": "ple-11-06",
  "prompt": "ผู้มีอาการจามและคันจมูกเฉพาะเวลาปัดฝุ่นในบ้าน ควรนำข้อมูลใดมาใช้",
  "options": [
   {
    "text": "นับเฉพาะจำนวนครั้งที่สั่งน้ำมูกในร้าน",
    "rationale": "ตัวเลขครั้งเดียวไม่บอกสิ่งกระตุ้นหรือผลกระทบต่อกิจวัตร"
   },
   {
    "text": "สรุปว่าติดเชื้อแบคทีเรียเมื่อมีน้ำมูก",
    "rationale": "น้ำมูกและจามเพียงอย่างเดียวไม่ยืนยันการติดเชื้อที่ต้องใช้ยาปฏิชีวนะ"
   },
   {
    "text": "เพิ่มยาแก้แพ้เป็นสิ่งแรกโดยไม่ถามว่าปัดฝุ่นเวลาใด",
    "rationale": "รูปแบบอาการที่สัมพันธ์กับฝุ่นอาจนำไปสู่การลดสิ่งกระตุ้นและติดตามผลได้"
   },
   {
    "text": "ระบุสิ่งกระตุ้นที่สัมพันธ์กับอาการและหาวิธีลดการสัมผัส",
    "rationale": "รูปแบบอาการที่สัมพันธ์กับการทำความสะอาดช่วยชี้สิ่งกระตุ้น ควรหารือวิธีลดการสัมผัสที่ทำได้และติดตามผลต่ออาการ"
   }
  ],
  "correct": 3,
  "clinicalNote": "รูปแบบอาการที่สัมพันธ์กับการทำความสะอาดช่วยชี้สิ่งกระตุ้น ควรหารือวิธีลดการสัมผัสที่ทำได้และติดตามผลต่ออาการ",
  "issues": [],
  "independentApproval": false
 },
 "ple-11-07": {
  "id": "ple-11-07",
  "sourceId": "ple",
  "title": "ภูมิแพ้ในผู้ต้องขับรถ",
  "pages": "238",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 25–26",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "US FDA · Some Medicines and Driving Don’t Mix",
    "locator": "Which medicines can affect driving? — sedatives and antihistamines",
    "url": "https://www.fda.gov/consumers/consumer-updates/some-medicines-and-driving-dont-mix"
   },
   {
    "title": "NHS · About chlorphenamine",
    "locator": "Key facts — sedating antihistamine and combination products",
    "url": "https://www.nhs.uk/medicines/chlorphenamine-including-piriton/about-chlorphenamine/"
   }
  ],
  "key": "ple-11-07",
  "prompt": "ผู้มีน้ำมูกและจามหลายวันต่อสัปดาห์แจ้งว่าต้องขับรถทุกเช้า ควรพิจารณาอะไร",
  "options": [
   {
    "text": "เปลี่ยนยาแก้แพ้ทุกครั้งโดยไม่เก็บประวัติ",
    "rationale": "อาจพลาดสิ่งกระตุ้นที่ลดได้หรือการใช้ยาที่คลาดเคลื่อน"
   },
   {
    "text": "ทวนผลกระทบต่อการทำงานและฤทธิ์ทำให้ง่วงของผลิตภัณฑ์ก่อนเสนอทางเลือก",
    "rationale": "ยาแก้แพ้บางชนิดทำให้ง่วงและตอบสนองช้าลง ควรตรวจตัวยาในผลิตภัณฑ์ทุกตัวและคุยถึงเวลาที่ต้องใช้สมาธิหรือขับรถ"
   },
   {
    "text": "สรุปว่าติดเชื้อแบคทีเรียเมื่อมีน้ำมูก",
    "rationale": "น้ำมูกและจามเพียงอย่างเดียวไม่ยืนยันการติดเชื้อที่ต้องใช้ยาปฏิชีวนะ"
   },
   {
    "text": "เลือกยาที่ทำให้ง่วงมากที่สุดเพราะคาดว่าออกฤทธิ์แรงกว่า",
    "rationale": "ความง่วงเพิ่มความเสี่ยงขณะขับรถและไม่ใช่ตัวแทนประสิทธิผลที่ต้องการ"
   }
  ],
  "correct": 1,
  "clinicalNote": "ยาแก้แพ้บางชนิดทำให้ง่วงและตอบสนองช้าลง ควรตรวจตัวยาในผลิตภัณฑ์ทุกตัวและคุยถึงเวลาที่ต้องใช้สมาธิหรือขับรถ",
  "issues": [],
  "independentApproval": false
 },
 "ple-11-08": {
  "id": "ple-11-08",
  "sourceId": "ple",
  "title": "ภูมิแพ้จมูกร่วมกับโรคตา",
  "pages": "239",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 27",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Glaucoma Research Foundation · Allergy and decongestant medications",
    "locator": "Angle-closure and open-angle glaucoma; checking OTC combination products with the eye specialist",
    "url": "https://glaucoma.org/articles/when-people-with-glaucoma-should-avoid-allergy-and-decongestant-medications"
   }
  ],
  "key": "ple-11-08",
  "prompt": "ผู้มีต้อหินหาซื้อยารวมแก้คัดจมูกโดยไม่ทราบส่วนประกอบ ควรทำอะไร",
  "options": [
   {
    "text": "จัดรายการจากชื่อการค้าที่จำได้เท่านั้น",
    "rationale": "ชื่อคล้ายกันอาจเป็นคนละตัวยาหรือความแรงและชื่อเดียวกันอาจมีหลายรูปแบบ"
   },
   {
    "text": "ตรวจชนิดยา โรคตาที่เป็น และคำเตือนเฉพาะรายก่อนจ่าย",
    "rationale": "ส่วนประกอบในยาแก้หวัดชนิดรวมบางตัวอาจเพิ่มความเสี่ยงมุมตาปิดในผู้ที่มุมตาแคบ ควรยืนยันชนิดต้อหินและปรึกษาทีมจักษุก่อนใช้เมื่อไม่แน่ใจ"
   },
   {
    "text": "เลือกยาแก้คัดจมูกโดยไม่ทราบชนิดต้อหิน",
    "rationale": "ข้อควรระวังขึ้นกับต้อหินและสารออกฤทธิ์ ต้องตรวจทั้งสองส่วนร่วมกัน"
   },
   {
    "text": "ให้ผู้รับบริการเลือกใบที่คุ้นเคยเอง",
    "rationale": "ความคุ้นเคยไม่ยืนยันเจตนาผู้สั่งหรือว่ายาที่ขัดกันปลอดภัย"
   }
  ],
  "correct": 1,
  "clinicalNote": "ส่วนประกอบในยาแก้หวัดชนิดรวมบางตัวอาจเพิ่มความเสี่ยงมุมตาปิดในผู้ที่มุมตาแคบ ควรยืนยันชนิดต้อหินและปรึกษาทีมจักษุก่อนใช้เมื่อไม่แน่ใจ",
  "issues": [],
  "independentApproval": false
 },
 "ple-11-09": {
  "id": "ple-11-09",
  "sourceId": "ple",
  "title": "ภูมิแพ้รบกวนการนอนของเด็กเล็ก",
  "pages": "239",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 28",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "US FDA · Giving children the right medicine and dose",
    "locator": "Read the Drug Facts label — active ingredients, age or weight directions and measuring devices",
    "url": "https://www.fda.gov/drugs/safe-use-over-counter-otc-medicines-children/got-sick-kid-dont-guess-read-label-make-sure-youre-giving-your-children-right-medicine-and-right"
   },
   {
    "title": "NHS · Allergic rhinitis",
    "locator": "Causes of allergic rhinitis; How to prevent allergic rhinitis",
    "url": "https://www.nhs.uk/conditions/allergic-rhinitis/"
   }
  ],
  "key": "ple-11-09",
  "prompt": "ผู้ดูแลต้องการนำยาแก้แพ้ของตนมาใช้กับเด็กวัยก่อนเรียนที่นอนลำบากเพราะคัดจมูก ควรทำอะไร",
  "options": [
   {
    "text": "ประเมินความรุนแรงและตรวจช่วงอายุ รูปแบบและความแรงของผลิตภัณฑ์สำหรับเด็ก",
    "rationale": "ยาและความแรงสำหรับผู้ใหญ่อาจไม่เหมาะกับเด็กวัยก่อนเรียน ต้องตรวจเกณฑ์อายุและคำแนะนำเฉพาะผลิตภัณฑ์ พร้อมประเมินอาการที่รบกวนการนอน"
   },
   {
    "text": "สรุปว่าติดเชื้อแบคทีเรียเมื่อมีน้ำมูก",
    "rationale": "น้ำมูกและจามเพียงอย่างเดียวไม่ยืนยันการติดเชื้อที่ต้องใช้ยาปฏิชีวนะ"
   },
   {
    "text": "นับเฉพาะจำนวนครั้งที่สั่งน้ำมูกในร้าน",
    "rationale": "ตัวเลขครั้งเดียวไม่บอกสิ่งกระตุ้นหรือผลกระทบต่อกิจวัตร"
   },
   {
    "text": "แบ่งยาเม็ดผู้ใหญ่ตามสัดส่วนความสูงของเด็ก",
    "rationale": "ความสูงไม่ใช่หลักทั่วไปในการกำหนดขนาด และผลิตภัณฑ์อาจมีข้อจำกัดอายุ"
   }
  ],
  "correct": 0,
  "clinicalNote": "ยาและความแรงสำหรับผู้ใหญ่อาจไม่เหมาะกับเด็กวัยก่อนเรียน ต้องตรวจเกณฑ์อายุและคำแนะนำเฉพาะผลิตภัณฑ์ พร้อมประเมินอาการที่รบกวนการนอน",
  "issues": [],
  "independentApproval": false
 },
 "ple-11-10": {
  "id": "ple-11-10",
  "sourceId": "ple",
  "title": "เด็กวัยเรียนจามซ้ำ",
  "pages": "239",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 29",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "BSACI · Guideline for diagnosis and management of allergic and non-allergic rhinitis",
    "locator": "Paediatric rhinitis, PDF p. 21 — sleep problems and effects on school performance",
    "url": "https://www.bsaci.org/wp-content/uploads/2020/01/Scadding_et_al-2017-Clinical_amp_Experimental_Allergy.pdf#page=21"
   },
   {
    "title": "NHS · Allergic rhinitis",
    "locator": "Causes of allergic rhinitis; How to prevent allergic rhinitis",
    "url": "https://www.nhs.uk/conditions/allergic-rhinitis/"
   }
  ],
  "key": "ple-11-10",
  "prompt": "ผู้ปกครองถามว่าจะติดตามผลการดูแลอาการจมูกอักเสบจากภูมิแพ้ในเด็กอย่างไร",
  "options": [
   {
    "text": "สรุปว่าติดเชื้อแบคทีเรียเมื่อมีน้ำมูก",
    "rationale": "น้ำมูกและจามเพียงอย่างเดียวไม่ยืนยันการติดเชื้อที่ต้องใช้ยาปฏิชีวนะ"
   },
   {
    "text": "ติดตามเฉพาะการมียาเหลือในแผงตอนปิดเทอม",
    "rationale": "ไม่สะท้อนผลต่อการนอน สมาธิ การเรียน หรือความสัมพันธ์กับการสัมผัสสิ่งกระตุ้น"
   },
   {
    "text": "จดสิ่งกระตุ้น ความถี่ การนอน และผลต่อกิจกรรมในโรงเรียน",
    "rationale": "การติดตามการนอน ความง่วงระหว่างเรียน และกิจกรรมที่ได้รับผลกระทบช่วยเห็นความรุนแรงของโรคในเด็กได้ดีกว่าการนับครั้งที่จามเพียงอย่างเดียว"
   },
   {
    "text": "เปลี่ยนยาแก้แพ้ทุกครั้งโดยไม่เก็บประวัติ",
    "rationale": "อาจพลาดสิ่งกระตุ้นที่ลดได้หรือการใช้ยาที่คลาดเคลื่อน"
   }
  ],
  "correct": 2,
  "clinicalNote": "การติดตามการนอน ความง่วงระหว่างเรียน และกิจกรรมที่ได้รับผลกระทบช่วยเห็นความรุนแรงของโรคในเด็กได้ดีกว่าการนับครั้งที่จามเพียงอย่างเดียว",
  "issues": [],
  "independentApproval": false
 },
 "ple-11-11": {
  "id": "ple-11-11",
  "sourceId": "ple",
  "title": "น้ำมูกใสหลังใกล้ชิดสัตว์เลี้ยง",
  "pages": "240",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "ให้คำแนะนำและลดการเกิดซ้ำ",
  "sourceUnit": "บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 30",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Allergic rhinitis",
    "locator": "Causes of allergic rhinitis; How to prevent allergic rhinitis",
    "url": "https://www.nhs.uk/conditions/allergic-rhinitis/"
   }
  ],
  "key": "ple-11-11",
  "prompt": "ผู้สูงวัยจามคันจมูกหลังสัตว์เลี้ยงเข้าถึงห้องนอน อยากลดอาการโดยไม่เพิ่มยา ควรแนะนำอะไร",
  "options": [
   {
    "text": "นับเฉพาะจำนวนครั้งที่สั่งน้ำมูกในร้าน",
    "rationale": "ตัวเลขครั้งเดียวไม่บอกสิ่งกระตุ้นหรือผลกระทบต่อกิจวัตร"
   },
   {
    "text": "เพิ่มยาทุกครั้งที่สัตว์เลี้ยงอยู่ในบ้านโดยไม่ติดตามสภาพแวดล้อม",
    "rationale": "ควรประเมินว่าการลดการสัมผัสในห้องนอนช่วยลดอาการหรือไม่"
   },
   {
    "text": "เปลี่ยนยาแก้แพ้ทุกครั้งโดยไม่เก็บประวัติ",
    "rationale": "อาจพลาดสิ่งกระตุ้นที่ลดได้หรือการใช้ยาที่คลาดเคลื่อน"
   },
   {
    "text": "หารือการลดการสัมผัสสิ่งกระตุ้นในห้องนอนและติดตามว่าอาการเปลี่ยนหรือไม่",
    "rationale": "การกันสัตว์เลี้ยงจากห้องนอนช่วยลดการสัมผัสที่สัมพันธ์กับอาการ ควรตกลงวิธีที่ทำได้จริงและติดตามว่าดีขึ้นเพียงใด"
   }
  ],
  "correct": 3,
  "clinicalNote": "การกันสัตว์เลี้ยงจากห้องนอนช่วยลดการสัมผัสที่สัมพันธ์กับอาการ ควรตกลงวิธีที่ทำได้จริงและติดตามว่าดีขึ้นเพียงใด",
  "issues": [],
  "independentApproval": false
 },
 "ple-11-12": {
  "id": "ple-11-12",
  "sourceId": "ple",
  "title": "ปากบวมและหายใจลำบาก",
  "pages": "240",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 31",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Resuscitation Council UK · First Aid Guidelines 2025",
    "locator": "Anaphylaxis — recognition, summoning emergency services and intramuscular adrenaline",
    "url": "https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/first-aid-guidelines"
   }
  ],
  "key": "ple-11-12",
  "prompt": "ผู้รับไอบูโพรเฟนมีลมพิษและหายใจลำบากกะทันหัน ควรจัดลำดับงานใดก่อน",
  "options": [
   {
    "text": "วัดขนาดผื่นและรอให้ผื่นลามจึงส่งต่อ",
    "rationale": "ขนาดผื่นไม่ใช่ตัววัดความรุนแรงของการหายใจหรือระบบไหลเวียน"
   },
   {
    "text": "รอผลตรวจภูมิแพ้ก่อนเรียกทีมฉุกเฉิน",
    "rationale": "ผลทดสอบไม่จำเป็นสำหรับการรับรู้ภาวะคุกคามชีวิต ณ จุดเกิดเหตุ"
   },
   {
    "text": "เรียกทีมฉุกเฉินทันทีและให้ adrenaline เข้ากล้ามต้นขาด้านนอกโดยผู้มีหน้าที่หรือใช้อุปกรณ์ฉีดอัตโนมัติตามแนวทาง",
    "rationale": "ลมพิษร่วมกับหายใจลำบากอย่างฉับพลันเข้าได้กับ anaphylaxis ต้องเร่งช่วยชีวิต การบันทึกยาต้นเหตุทำหลังหรือพร้อมการช่วยเหลือโดยไม่ทำให้ช้า"
   },
   {
    "text": "รอว่าลมพิษจะเพิ่มจำนวนก่อนแจ้งทีมฉุกเฉิน",
    "rationale": "การหายใจลำบากหลังรับยาเป็นสัญญาณอันตรายอยู่แล้ว ไม่ต้องรอผื่นเพิ่ม"
   }
  ],
  "correct": 2,
  "clinicalNote": "ลมพิษร่วมกับหายใจลำบากอย่างฉับพลันเข้าได้กับ anaphylaxis ต้องเร่งช่วยชีวิต การบันทึกยาต้นเหตุทำหลังหรือพร้อมการช่วยเหลือโดยไม่ทำให้ช้า",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-11-13": {
  "id": "ple-11-13",
  "sourceId": "ple",
  "title": "บวมหลังมีการเปลี่ยนรายการยา",
  "pages": "240–241",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "ทบทวนความปลอดภัยด้านยา",
  "sourceUnit": "บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 32",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Oedema",
    "locator": "Urgent advice and Immediate action required — unexplained swelling in one leg, chest pain or breathlessness",
    "url": "https://www.nhs.uk/conditions/oedema/"
   },
   {
    "title": "NICE NG5 · Medicines optimisation",
    "locator": "1.2 Medicines-related communication systems and 1.3 Medicines reconciliation — current medicine name, strength, form, dose, timing and frequency",
    "url": "https://www.nice.org.uk/guidance/ng5/chapter/recommendations"
   }
  ],
  "key": "ple-11-13",
  "prompt": "ผู้ที่รักษาเบาหวานและความดันมีขาบวมหลังปรับยา อยากเพิ่มยาขับปัสสาวะเอง ควรตรวจอะไร",
  "options": [
   {
    "text": "สรุปว่าบวมเท่ากับต้องเพิ่มยาขับปัสสาวะเสมอ",
    "rationale": "ยาบางชนิด สภาพหลอดเลือดและโรคระบบทำให้บวมได้ต่างกลไก ต้องประเมินก่อน"
   },
   {
    "text": "ใช้ใบยาที่มีจำนวนรายการมากกว่าเป็นหลัก",
    "rationale": "จำนวนรายการไม่แสดงว่าคำสั่งนั้นเป็นเวอร์ชันล่าสุดหรือเป็นยาที่ใช้จริง"
   },
   {
    "text": "คัดกรองหอบ เจ็บหน้าอก และขาบวมข้างเดียวก่อน แล้วตรวจยาและลำดับเวลาเพื่อส่งต่อในระดับที่เหมาะสม",
    "rationale": "ขาบวมอาจสัมพันธ์กับยา ลิ่มเลือด หรือโรคหัวใจ หากหอบหรือเจ็บหน้าอกให้ส่งฉุกเฉินทันที ส่วนขาบวมข้างเดียวโดยไม่ทราบสาเหตุต้องตรวจเร่งด่วน"
   },
   {
    "text": "ให้ผู้รับบริการเลือกใบที่คุ้นเคยเอง",
    "rationale": "ความคุ้นเคยไม่ยืนยันเจตนาผู้สั่งหรือว่ายาที่ขัดกันปลอดภัย"
   }
  ],
  "correct": 2,
  "clinicalNote": "ขาบวมอาจสัมพันธ์กับยา ลิ่มเลือด หรือโรคหัวใจ หากหอบหรือเจ็บหน้าอกให้ส่งฉุกเฉินทันที ส่วนขาบวมข้างเดียวโดยไม่ทราบสาเหตุต้องตรวจเร่งด่วน",
  "issues": [],
  "independentApproval": false
 },
 "ple-11-14": {
  "id": "ple-11-14",
  "sourceId": "ple",
  "title": "ผิวลอกหลังได้รับยาต้านเชื้อ",
  "pages": "241",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 33",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Stevens-Johnson syndrome",
    "locator": "Immediate action required — rash, blistering, peeling skin and mouth or eye involvement",
    "url": "https://www.nhs.uk/conditions/stevens-johnson-syndrome/"
   },
   {
    "title": "NICE CG183 · Drug allergy: diagnosis and management",
    "locator": "1.2.2–1.2.3 Documentation and sharing information — suspected medicine, reaction, timing and severity",
    "url": "https://www.nice.org.uk/guidance/cg183/resources/drug-allergy-diagnosis-and-management-pdf-35109811020229#page=16"
   }
  ],
  "key": "ple-11-14",
  "prompt": "ผู้ป่วยมีไข้ ผื่นเจ็บ และแผลที่เยื่อบุไม่นานหลังเริ่มยาชนิดใหม่ ควรทำอะไร",
  "options": [
   {
    "text": "นัดทดสอบใช้ยาตัวเดิมด้วยตนเองเพื่อพิสูจน์",
    "rationale": "การสัมผัสซ้ำอาจเป็นอันตราย โดยเฉพาะเมื่อมีสัญญาณรุนแรง"
   },
   {
    "text": "รอดูผิวลอกก่อนจึงจะถือว่าน่ากังวล",
    "rationale": "แผลเยื่อบุร่วมกับผื่นเจ็บอาจเกิดก่อนผิวลอกกว้าง"
   },
   {
    "text": "ส่งฉุกเฉินเพื่อประเมินผื่นแพ้ยารุนแรง พร้อมส่งรายชื่อยาและวันเริ่ม",
    "rationale": "ไข้ ผื่นเจ็บ และแผลเยื่อบุหลังเริ่มยาเป็นสัญญาณอันตราย ระหว่างส่งโรงพยาบาลให้รวบรวมยาที่เพิ่งเริ่มพร้อมวันเริ่มโดยไม่ทำให้การดูแลล่าช้า"
   },
   {
    "text": "รักษาเป็นลมพิษทั่วไปโดยไม่ตรวจปากและตา",
    "rationale": "เยื่อบุและอาการทั่วร่างกายมีความสำคัญต่อการระบุผื่นแพ้ยารุนแรง"
   }
  ],
  "correct": 2,
  "clinicalNote": "ไข้ ผื่นเจ็บ และแผลเยื่อบุหลังเริ่มยาเป็นสัญญาณอันตราย ระหว่างส่งโรงพยาบาลให้รวบรวมยาที่เพิ่งเริ่มพร้อมวันเริ่มโดยไม่ทำให้การดูแลล่าช้า",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-11-15": {
  "id": "ple-11-15",
  "sourceId": "ple",
  "title": "ผื่นที่ปลายมือและริมฝีปาก",
  "pages": "241–242",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 34",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Stevens-Johnson syndrome",
    "locator": "Immediate action required — rash, blistering, peeling skin and mouth or eye involvement",
    "url": "https://www.nhs.uk/conditions/stevens-johnson-syndrome/"
   },
   {
    "title": "NICE CG183 · Drug allergy: diagnosis and management",
    "locator": "1.2.2–1.2.3 Documentation and sharing information — suspected medicine, reaction, timing and severity",
    "url": "https://www.nice.org.uk/guidance/cg183/resources/drug-allergy-diagnosis-and-management-pdf-35109811020229#page=16"
   }
  ],
  "key": "ple-11-15",
  "prompt": "ผู้มารับยาซ้ำเล่าว่ามีผื่นที่มือและแผลในปากหลังเริ่มยาเดิม ควรทำอย่างไร",
  "options": [
   {
    "text": "รอดูผิวลอกก่อนจึงจะถือว่าน่ากังวล",
    "rationale": "แผลเยื่อบุร่วมกับผื่นเจ็บอาจเกิดก่อนผิวลอกกว้าง"
   },
   {
    "text": "จัดเป็นผื่นแพ้ชนิดไม่รุนแรงจากสีผื่น",
    "rationale": "ระดับความรุนแรงขึ้นกับระบบอวัยวะ อาการทั่วไป และเยื่อบุด้วย"
   },
   {
    "text": "งดจ่ายยาที่สงสัยซ้ำ ส่งประเมินฉุกเฉิน และนำข้อมูลยาพร้อมเวลาที่เริ่มอาการไปด้วย",
    "rationale": "ผื่นร่วมกับแผลในปากหลังใช้ยาอาจเป็นปฏิกิริยารุนแรง ให้ส่งตรวจทันทีและงดให้ยาที่สงสัยซ้ำระหว่างรอการประเมิน ลักษณะเท่านี้ยังระบุชนิดผื่นไม่ได้"
   },
   {
    "text": "ใช้ยาเดิมซ้ำอีกครั้งเพื่อสังเกตว่าผื่นขึ้นที่มือหรือไม่",
    "rationale": "แผลเยื่อบุร่วมกับผื่นหลังใช้ยาต้องประเมินเร่งด่วน การทดลองซ้ำอาจเสี่ยงรุนแรง"
   }
  ],
  "correct": 2,
  "clinicalNote": "ผื่นร่วมกับแผลในปากหลังใช้ยาอาจเป็นปฏิกิริยารุนแรง ให้ส่งตรวจทันทีและงดให้ยาที่สงสัยซ้ำระหว่างรอการประเมิน ลักษณะเท่านี้ยังระบุชนิดผื่นไม่ได้",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-11-16": {
  "id": "ple-11-16",
  "sourceId": "ple",
  "title": "หนังตาบวมหลังใช้ยา",
  "pages": "242",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "ประเมินและบันทึกประวัติแพ้ยา",
  "sourceUnit": "บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 35",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Resuscitation Council UK · First Aid Guidelines 2025",
    "locator": "Anaphylaxis — recognition, summoning emergency services and intramuscular adrenaline",
    "url": "https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/first-aid-guidelines"
   },
   {
    "title": "NICE CG183 · Drug allergy: diagnosis and management",
    "locator": "1.2.2–1.2.3 Documentation and sharing information — suspected medicine, reaction, timing and severity",
    "url": "https://www.nice.org.uk/guidance/cg183/resources/drug-allergy-diagnosis-and-management-pdf-35109811020229#page=16"
   }
  ],
  "key": "ple-11-16",
  "prompt": "ผู้รับบริการมีหนังตาบวมหลังรับยาแก้ปวดและรับประทานอาหารที่ไม่คุ้นเคย ควรเก็บข้อมูลอะไร",
  "options": [
   {
    "text": "ใช้สีหรือรูปทรงเม็ดยาแทนชื่อสาร",
    "rationale": "รูปร่างเปลี่ยนตามผู้ผลิตและระบุยาต้องสงสัยไม่ได้แน่นอน"
   },
   {
    "text": "ลบการแจ้งแพ้เพราะไม่พบบัตรกระดาษ",
    "rationale": "ควรบันทึกความไม่แน่นอนและสืบประวัติเพิ่มโดยรักษาข้อมูลความปลอดภัยไว้"
   },
   {
    "text": "ระบุว่าอาหารเป็นสาเหตุแน่นอนโดยไม่ถามเวลายาแก้ปวด",
    "rationale": "การมีทั้งยาและอาหารเป็นปัจจัยใหม่ต้องสร้างลำดับเหตุการณ์และคัดกรองอันตรายก่อน"
   },
   {
    "text": "คัดกรองอาการทางเดินหายใจและบันทึกลำดับเวลาของยา อาหาร และอาการ",
    "rationale": "ประเมินหายใจลำบาก เสียงเปลี่ยน บวมในปากหรือคอ และหน้ามืดก่อน หากพบให้ดำเนินการฉุกเฉิน การบวมเฉพาะหนังตายังบอกไม่ได้ว่าเกิดจากยาหรืออาหาร"
   }
  ],
  "correct": 3,
  "clinicalNote": "ประเมินหายใจลำบาก เสียงเปลี่ยน บวมในปากหรือคอ และหน้ามืดก่อน หากพบให้ดำเนินการฉุกเฉิน การบวมเฉพาะหนังตายังบอกไม่ได้ว่าเกิดจากยาหรืออาหาร",
  "issues": [],
  "independentApproval": false
 },
 "ple-11-17": {
  "id": "ple-11-17",
  "sourceId": "ple",
  "title": "บาดทะยักในครรภ์",
  "pages": "242–243",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "คัดกรองประวัติและความพร้อมรับวัคซีน",
  "sourceUnit": "บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 36–38",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "กรมควบคุมโรค · โปสเตอร์กำหนดการให้วัคซีน ปี 2569",
    "locator": "หน้า 1 ตารางหญิงตั้งครรภ์ และตารางเด็กที่มารับวัคซีนไม่ครบถ้วนหรือล่าช้า",
    "url": "https://ddc.moph.go.th/uploads/publish/1763420260107121721.pdf#page=1"
   },
   {
    "title": "กรมควบคุมโรค · กำหนดการให้วัคซีนตามแผนงานสร้างเสริมภูมิคุ้มกันโรค ปี 2569",
    "locator": "เอกสารแนบกำหนดการให้วัคซีนตามแผนงานฯ เผยแพร่ 14 กรกฎาคม 2569",
    "url": "https://ddc.moph.go.th/dncd/publishinfodetail.php?publish=17937"
   }
  ],
  "key": "ple-11-17",
  "prompt": "ผู้ตั้งครรภ์จำประวัติการฉีดวัคซีนไม่ได้และถามว่าต้องฉีดเข็มใด ควรทำอะไร",
  "options": [
   {
    "text": "คัดวันรับวัคซีนจากสมุดของคนวัยใกล้กัน",
    "rationale": "อายุเท่ากันไม่ได้ยืนยันว่าเคยได้เข็มเดียวกัน"
   },
   {
    "text": "ใช้จำนวนเข็มตามอายุครรภ์เพียงอย่างเดียว",
    "rationale": "ต้องพิจารณาประวัติเดิมและกำหนดการไทยในปีที่ให้บริการควบคู่กัน"
   },
   {
    "text": "ลงวันที่ประมาณเป็นหลักฐานการรับจริง",
    "rationale": "ทำให้การประเมินจำนวนเข็มและช่วงห่างคลาดเคลื่อน"
   },
   {
    "text": "ทวนหลักฐานการได้รับวัคซีน อายุครรภ์ และแนวทางประเทศไทยฉบับที่ใช้ในคลินิก",
    "rationale": "ตารางสำหรับหญิงตั้งครรภ์แยกแนวทางตามประวัติเข็มเดิม ให้ทวนสมุดหรือฐานข้อมูลและอายุครรภ์ก่อนนัดวัคซีนตามแนวทางไทยของปีนั้น"
   }
  ],
  "correct": 3,
  "clinicalNote": "ตารางสำหรับหญิงตั้งครรภ์แยกแนวทางตามประวัติเข็มเดิม ให้ทวนสมุดหรือฐานข้อมูลและอายุครรภ์ก่อนนัดวัคซีนตามแนวทางไทยของปีนั้น",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-11-18": {
  "id": "ple-11-18",
  "sourceId": "ple",
  "title": "วัคซีนหลังคลอดในทารกเสี่ยง",
  "pages": "243",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "คัดกรองประวัติและความพร้อมรับวัคซีน",
  "sourceUnit": "บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 39 สถานการณ์ 1–2",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "CDC · Management of Infants Born to Women with HBV Infection",
    "locator": "Page 1 — birth prophylaxis within 12 hours, vaccine and HBIG at separate sites; birth weight-specific schedules",
    "url": "https://www.cdc.gov/vaccines/programs/perinatal-hepb/downloads/HepB-Provider-tipsheet-508.pdf#page=1"
   }
  ],
  "key": "ple-11-18",
  "prompt": "มารดามีหลักฐานว่า HBsAg เป็นบวก สิ่งใดจำเป็นในการส่งต่อข้อมูลเข้าห้องคลอด",
  "options": [
   {
    "text": "ใช้ผลวัคซีนของทารกคนก่อนไว้แทนประวัติรายนี้",
    "rationale": "ข้อมูลของพี่น้องไม่ยืนยันการได้รับวัคซีนหรือความเสี่ยงของทารกคนปัจจุบัน"
   },
   {
    "text": "นัดทารกมาวัคซีนรอบแรกตามอายุโดยไม่แจ้งผลของมารดา",
    "rationale": "การป้องกันหลังสัมผัสสำหรับทารกกลุ่มนี้ต้องเริ่มตั้งแต่หลังคลอดตามกรอบเวลา"
   },
   {
    "text": "รอให้ทารกมีอาการก่อนนัดรับวัคซีน",
    "rationale": "จะพลาดช่วงที่ต้องป้องกันหลังสัมผัส"
   },
   {
    "text": "แจ้งผล HBsAg และประสานวัคซีนตับอักเสบบีร่วมกับ HBIG ภายใน 12 ชั่วโมงหลังคลอดตามแนวทาง",
    "rationale": "ส่งผลตรวจมารดาให้ทีมทำคลอดทันเวลา เพื่อให้วัคซีนตับอักเสบบีและภูมิคุ้มกันสำเร็จรูป HBIG คนละตำแหน่งภายใน 12 ชั่วโมงหลังเกิด พร้อมจัดแผนเข็มถัดไปตามน้ำหนักแรกเกิด"
   }
  ],
  "correct": 3,
  "clinicalNote": "ส่งผลตรวจมารดาให้ทีมทำคลอดทันเวลา เพื่อให้วัคซีนตับอักเสบบีและภูมิคุ้มกันสำเร็จรูป HBIG คนละตำแหน่งภายใน 12 ชั่วโมงหลังเกิด พร้อมจัดแผนเข็มถัดไปตามน้ำหนักแรกเกิด",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-11-19": {
  "id": "ple-11-19",
  "sourceId": "ple",
  "title": "เด็กขาดนัดวัคซีน",
  "pages": "244",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "คัดกรองประวัติและความพร้อมรับวัคซีน",
  "sourceUnit": "บท 11 ภูมิคุ้มกันและการแพ้ยา · ข้อ 40",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "กรมควบคุมโรค · โปสเตอร์กำหนดการให้วัคซีน ปี 2569",
    "locator": "หน้า 1 ตารางหญิงตั้งครรภ์ และตารางเด็กที่มารับวัคซีนไม่ครบถ้วนหรือล่าช้า",
    "url": "https://ddc.moph.go.th/uploads/publish/1763420260107121721.pdf#page=1"
   },
   {
    "title": "กรมควบคุมโรค · กำหนดการให้วัคซีนตามแผนงานสร้างเสริมภูมิคุ้มกันโรค ปี 2569",
    "locator": "เอกสารแนบกำหนดการให้วัคซีนตามแผนงานฯ เผยแพร่ 14 กรกฎาคม 2569",
    "url": "https://ddc.moph.go.th/dncd/publishinfodetail.php?publish=17937"
   }
  ],
  "key": "ple-11-19",
  "prompt": "เด็กวัยเรียนมีสมุดวัคซีนบันทึกถึงช่วงวัยเล็ก ก่อนจัดนัดใหม่ต้องตรวจอะไร",
  "options": [
   {
    "text": "นับทุกเข็มที่มีในสมุดรวมกันโดยไม่แยกชนิดวัคซีน",
    "rationale": "ความครบของอนุกรมและระยะห่างต้องตรวจแยกตามวัคซีน"
   },
   {
    "text": "ใช้กำหนดการในเฉลยเก่าโดยไม่ตรวจปี",
    "rationale": "ชนิดวัคซีนและกำหนดการของไทยอาจเปลี่ยนได้"
   },
   {
    "text": "เทียบชื่อวัคซีน วันที่รับ และเข็มที่ได้รับกับตารางเก็บตกของไทยปัจจุบัน",
    "rationale": "ตารางไทยแยกการให้วัคซีนตามวัยจากการให้เก็บตก ชนิดวัคซีน วันที่ และจำนวนเข็มที่ตรวจสอบได้ช่วยหลีกเลี่ยงการตกหล่นหรือให้ซ้ำโดยไม่จำเป็น"
   },
   {
    "text": "ลงวันที่ประมาณเป็นหลักฐานการรับจริง",
    "rationale": "ทำให้การประเมินจำนวนเข็มและช่วงห่างคลาดเคลื่อน"
   }
  ],
  "correct": 2,
  "clinicalNote": "ตารางไทยแยกการให้วัคซีนตามวัยจากการให้เก็บตก ชนิดวัคซีน วันที่ และจำนวนเข็มที่ตรวจสอบได้ช่วยหลีกเลี่ยงการตกหล่นหรือให้ซ้ำโดยไม่จำเป็น",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-11-20": {
  "id": "ple-11-20",
  "sourceId": "ple",
  "title": "ภาพหลายชุดของยาแก้แพ้และยาที่เกี่ยวกับภูมิคุ้มกัน",
  "pages": "228–234",
  "topic": "ภูมิคุ้มกันและการแพ้ยา",
  "skill": "ตรวจสอบภาพและหลักฐาน",
  "sourceUnit": "บท 11 ภูมิคุ้มกัน · ข้อ 9–20 · PDF หน้า 228–234",
  "status": "needs-review",
  "verification": "needs-review",
  "refs": [
   {
    "title": "NIH PubChem · Search by Chemical Structure or Formula",
    "url": "https://pubchem.ncbi.nlm.nih.gov/docs/structure-search",
    "locator": "Starting Points · Identity search using a chemical structure; ใช้เทียบเอกลักษณ์โครงสร้างภายหลังจัดทำภาพใหม่"
   }
  ],
  "key": "ple-11-20",
  "prompt": "หากร่างข้อเปรียบเทียบยาขึ้นใหม่ จะกำหนดรหัสภาพและลักษณะเชิงโครงสร้างอย่างไรให้โยงข้อกับตัวเลือกได้ถูกชุด?",
  "options": [
   {
    "text": "ทวนจุดต่อระหว่างหน้า",
    "rationale": "จุดทวนสอบสำหรับผู้ตรวจอิสระ เพื่อตรวจว่าข้อมูลของข้อหนึ่งไม่ถูกนำมาโยงกับอีกข้อ"
   },
   {
    "text": "ตรวจหัวข้อของแต่ละชุดภาพ",
    "rationale": "จุดทวนสอบสำหรับอาจารย์ผู้ออกข้อใหม่ เพื่อระบุว่าผู้เรียนต้องสังเกตลักษณะใด"
   },
   {
    "text": "แยกตัวอักษรที่ซ้ำในคนละข้อ",
    "rationale": "จุดทวนสอบสำหรับอาจารย์ผู้ออกข้อใหม่ เพื่อลดความคลาดเคลื่อนเมื่อวางคำถามเทียบกับภาพ"
   },
   {
    "text": "ผูกตัวเลือกใหม่กับภาพที่ตรวจแล้ว",
    "rationale": "จุดทวนสอบก่อนใช้จริง เพื่อยืนยันความชัดเจนของสื่อและความเป็นคำตอบเดียวในโจทย์ใหม่"
   }
  ],
  "correct": null,
  "clinicalNote": "หน้า 228 เป็นข้อความ และหลายชุดภาพในหน้าถัดมาใช้อักษร A–D ซ้ำ มีภาพที่ต่อข้ามหน้า ผู้ตรวจต้องทวนรหัสภายในแต่ละชุดก่อนจับคู่กับสื่อใหม่",
  "issues": [
   "ตรวจเอกสารต้นฉบับจากภาพจริงแล้ว ภาพอ่านได้",
   "รอภาพใหม่ที่มีสิทธิ์ใช้และการตรวจจับคู่โจทย์กับตัวเลือกโดยอาจารย์อิสระก่อนกำหนดเฉลย",
   "ไม่คัดลอกภาพ ตัวอักษรเฉลย หรือหมายเหตุเขียนมือจากต้นฉบับ"
  ],
  "independentApproval": false
 },
 "ple-12-01": {
  "id": "ple-12-01",
  "sourceId": "ple",
  "title": "ประเมินภาวะซีด",
  "pages": "262–264",
  "topic": "ระบบเลือด",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 12 ระบบเลือด · ข้อ 1–9",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHLBI · Anemia: Diagnosis",
    "locator": "Medical history, complete blood count and additional tests to establish cause",
    "url": "https://www.nhlbi.nih.gov/health/anemia/diagnosis"
   },
   {
    "title": "NHLBI · Iron-deficiency anemia",
    "locator": "How is iron-deficiency anemia diagnosed? — CBC, iron studies and looking for blood loss",
    "url": "https://www.nhlbi.nih.gov/health/anemia/iron-deficiency-anemia"
   }
  ],
  "key": "ple-12-01",
  "prompt": "ผู้เข้ารับบริการอ่อนเพลียและคิดจะเริ่มธาตุเหล็กเอง ทีมควรยืนยันข้อมูลใด",
  "options": [
   {
    "text": "เริ่มธาตุเหล็กก่อนแล้วใช้การตอบสนองแทนการประเมินทั้งหมด",
    "rationale": "การปรับยาโดยไม่หาสาเหตุอาจพลาดการเสียเลือดหรือภาวะซีดชนิดอื่น"
   },
   {
    "text": "ตัดสินจากสีเปลือกตาอย่างเดียว",
    "rationale": "อาการซีดจากการมองไม่ระบุชนิดและสาเหตุภาวะโลหิตจาง"
   },
   {
    "text": "ประเมินผลเม็ดเลือด สถานะธาตุเหล็ก และสาเหตุที่ทำให้เสียเลือดหรือได้รับธาตุเหล็กน้อย",
    "rationale": "ค่าเม็ดเลือดบอกว่ามีโลหิตจางหรือไม่ การตรวจธาตุเหล็กและซักเรื่องเลือดออกหรืออาหารจำเป็นต่อการหาสาเหตุก่อนเริ่มเสริมธาตุเหล็ก"
   },
   {
    "text": "เลือกเหล็กเสริมจากความเข้มของสีผิวทันที",
    "rationale": "ลักษณะผิวไม่แยกธาตุเหล็กต่ำจากภาวะซีดอื่นหรือปัญหาที่ไม่ใช่โลหิตจาง"
   }
  ],
  "correct": 2,
  "clinicalNote": "ค่าเม็ดเลือดบอกว่ามีโลหิตจางหรือไม่ การตรวจธาตุเหล็กและซักเรื่องเลือดออกหรืออาหารจำเป็นต่อการหาสาเหตุก่อนเริ่มเสริมธาตุเหล็ก",
  "issues": [],
  "independentApproval": false
 },
 "ple-12-02": {
  "id": "ple-12-02",
  "sourceId": "ple",
  "title": "ภาวะเม็ดเลือดแดงแตกในเด็ก",
  "pages": "264–266",
  "topic": "ระบบเลือด",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 12 ระบบเลือด · ข้อ 10–16",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Royal Children’s Hospital Melbourne · G6PD deficiency",
    "locator": "Signs and symptoms; when to see a doctor — jaundice, dark urine and triggers including infection and some medicines",
    "url": "https://www.rch.org.au/kidsinfo/fact_sheets/G6PD_deficiency/"
   }
  ],
  "key": "ple-12-02",
  "prompt": "เด็กมีไข้ เหลือง และปัสสาวะเข้มหลังการเจ็บป่วย ผู้ปกครองนำยาที่หามาเองมาด้วย ควรทำอย่างไร",
  "options": [
   {
    "text": "คัดทิ้งโรคเพราะไม่มีใครในครอบครัวเคยเล่า",
    "rationale": "การไม่มีประวัติที่ทราบไม่ตัดภาวะขาดเอนไซม์"
   },
   {
    "text": "เฉลี่ยปริมาณที่ดื่มวันก่อนแล้วสรุปว่าปัสสาวะเข้มเกิดจากดื่มน้ำน้อย",
    "rationale": "ภาวะเหลืองและซีดร่วมด้วยเป็นเหตุให้ต้องประเมินเม็ดเลือดแดงแตกอย่างเร่งด่วน"
   },
   {
    "text": "สรุปว่าปัสสาวะเข้มเกิดจากขาดน้ำเสมอ",
    "rationale": "อาการซีดและเหลืองร่วมกันทำให้ต้องนึกถึงเม็ดเลือดแดงแตกด้วย"
   },
   {
    "text": "ส่งประเมินอย่างเร่งด่วนและแจ้งยาหรือสิ่งสัมผัสทั้งหมด รวมถึงประวัติ G6PD",
    "rationale": "ภาวะเม็ดเลือดแดงแตกอาจทำให้ตัวเหลืองและปัสสาวะสีเข้ม การติดเชื้อและยาบางชนิดเป็นตัวกระตุ้นในผู้ที่พร่อง G6PD อาการนี้ต้องตรวจหาสาเหตุเร่งด่วน"
   }
  ],
  "correct": 3,
  "clinicalNote": "ภาวะเม็ดเลือดแดงแตกอาจทำให้ตัวเหลืองและปัสสาวะสีเข้ม การติดเชื้อและยาบางชนิดเป็นตัวกระตุ้นในผู้ที่พร่อง G6PD อาการนี้ต้องตรวจหาสาเหตุเร่งด่วน",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-12-03": {
  "id": "ple-12-03",
  "sourceId": "ple",
  "title": "ธาลัสซีเมียกับการซื้อธาตุเหล็ก",
  "pages": "266–271",
  "topic": "ระบบเลือด",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 12 ระบบเลือด · ข้อ 17–33",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NHS · Thalassaemia carriers",
    "locator": "Anaemia in thalassaemia carriers — iron supplements only if iron deficiency is diagnosed",
    "url": "https://www.nhs.uk/conditions/thalassaemia/carriers/"
   },
   {
    "title": "NHLBI · Iron-deficiency anemia",
    "locator": "How is iron-deficiency anemia diagnosed? — CBC, iron studies and looking for blood loss",
    "url": "https://www.nhlbi.nih.gov/health/anemia/iron-deficiency-anemia"
   }
  ],
  "key": "ple-12-03",
  "prompt": "ผู้ที่ทราบว่าตนเป็นพาหะธาลัสซีเมียมีเม็ดเลือดแดงขนาดเล็กและต้องการซื้อธาตุเหล็ก ควรตรวจอะไรเพิ่มเติม",
  "options": [
   {
    "text": "เริ่มธาตุเหล็กก่อนแล้วใช้การตอบสนองแทนการประเมินทั้งหมด",
    "rationale": "การปรับยาโดยไม่หาสาเหตุอาจพลาดการเสียเลือดหรือภาวะซีดชนิดอื่น"
   },
   {
    "text": "ยืนยันสาเหตุซีดและว่าขาดธาตุเหล็กจริงก่อนพิจารณาเสริม",
    "rationale": "พาหะธาลัสซีเมียอาจมีเม็ดเลือดแดงขนาดเล็กแม้ธาตุเหล็กเพียงพอ จึงต้องตรวจยืนยันการขาดธาตุเหล็กก่อนให้ยาเสริม"
   },
   {
    "text": "ถือว่าเหนื่อยทุกชนิดเกิดจากขาดเหล็ก",
    "rationale": "ความเหนื่อยเกิดได้จากหลายระบบและภาวะซีดก็มีหลายสาเหตุ"
   },
   {
    "text": "ถือว่าเม็ดเลือดแดงขนาดเล็กทุกรายจำเป็นต้องใช้ธาตุเหล็ก",
    "rationale": "ธาลัสซีเมียทำให้เม็ดเลือดเล็กได้โดยไม่ได้ขาดเหล็ก ต้องมีหลักฐานก่อนเสริม"
   }
  ],
  "correct": 1,
  "clinicalNote": "พาหะธาลัสซีเมียอาจมีเม็ดเลือดแดงขนาดเล็กแม้ธาตุเหล็กเพียงพอ จึงต้องตรวจยืนยันการขาดธาตุเหล็กก่อนให้ยาเสริม",
  "issues": [],
  "independentApproval": false
 },
 "ple-12-04": {
  "id": "ple-12-04",
  "sourceId": "ple",
  "title": "ซีดในโรคไตเรื้อรัง",
  "pages": "271–272",
  "topic": "ระบบเลือด",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 12 ระบบเลือด · ข้อ 34–37",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "KDIGO · 2026 Clinical Practice Guideline for the Management of Anemia in CKD",
    "locator": "Screening and evaluation algorithm for adults with CKD, PDF p. 19 — CBC, reticulocytes, ferritin and TSAT",
    "url": "https://kdigo.org/wp-content/uploads/2026/01/KDIGO-2026-Anemia-in-CKD-Guideline.pdf#page=19"
   }
  ],
  "key": "ple-12-04",
  "prompt": "ผู้ป่วยคลินิกไตอยากปรับยารักษาซีดตามความเหนื่อยเพียงอย่างเดียว ควรขอข้อมูลใด",
  "options": [
   {
    "text": "ตัดสินจากสีเปลือกตาอย่างเดียว",
    "rationale": "อาการซีดจากการมองไม่ระบุชนิดและสาเหตุภาวะโลหิตจาง"
   },
   {
    "text": "ตรวจผลเลือดที่เกี่ยวข้องและสถานะธาตุเหล็ก พร้อมทบทวนแผนแพทย์ก่อนปรับยา",
    "rationale": "ในโรคไตเรื้อรัง การประเมินโลหิตจางต้องดู CBC, reticulocyte count, ferritin และ transferrin saturation ร่วมกัน ไม่ปรับแผนจากอาการเหนื่อยเพียงอย่างเดียว"
   },
   {
    "text": "เพิ่มยารักษาซีดทุกครั้งที่รายงานว่าเหนื่อยมากขึ้น",
    "rationale": "อาการเหนื่อยไม่ระบุ Hb สถานะเหล็ก หรือสาเหตุอื่นในผู้ป่วยไต"
   },
   {
    "text": "เริ่มธาตุเหล็กก่อนแล้วใช้การตอบสนองแทนการประเมินทั้งหมด",
    "rationale": "การปรับยาโดยไม่หาสาเหตุอาจพลาดการเสียเลือดหรือภาวะซีดชนิดอื่น"
   }
  ],
  "correct": 1,
  "clinicalNote": "ในโรคไตเรื้อรัง การประเมินโลหิตจางต้องดู CBC, reticulocyte count, ferritin และ transferrin saturation ร่วมกัน ไม่ปรับแผนจากอาการเหนื่อยเพียงอย่างเดียว",
  "issues": [],
  "independentApproval": false
 },
 "ple-12-05": {
  "id": "ple-12-05",
  "sourceId": "ple",
  "title": "ซีดร่วมกับถ่ายดำหลังใช้ NSAID",
  "pages": "272",
  "topic": "ระบบเลือด",
  "skill": "คัดกรองและส่งต่อ",
  "sourceUnit": "บท 12 ระบบเลือด · ข้อ 38",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NIDDK · Symptoms and causes of gastrointestinal bleeding",
    "locator": "Symptoms of acute GI bleeding and symptoms of shock — black or tarry stool, fatigue and light-headedness",
    "url": "https://www.niddk.nih.gov/health-information/digestive-diseases/gastrointestinal-bleeding/symptoms-causes/"
   },
   {
    "title": "NHS · Ibuprofen for adults",
    "locator": "Taking ibuprofen with other medicines — other NSAIDs and increased ulcer risk",
    "url": "https://www.nhs.uk/medicines/ibuprofen-for-adults/"
   }
  ],
  "key": "ple-12-05",
  "prompt": "ผู้ที่ใช้ NSAID ต่อเนื่องมีอุจจาระดำ เหนื่อย และหน้ามืด ควรทำอย่างไร",
  "options": [
   {
    "text": "ส่งประเมินฉุกเฉินโดยแจ้งประวัติยาและลักษณะอุจจาระให้ทีมรักษา",
    "rationale": "อุจจาระดำคล้ายยางมะตอยร่วมกับหน้ามืดอาจบ่งเลือดออกทางเดินอาหาร การใช้ NSAID เพิ่มความเสี่ยง ต้องส่งฉุกเฉินโดยไม่รอผลเลือด"
   },
   {
    "text": "เลือกยาบรรเทาจากตำแหน่งอาการโดยไม่ถามอาการร่วม",
    "rationale": "ตำแหน่งไม่ช่วยตัดภาวะเลือดออกหรือสาเหตุรุนแรง"
   },
   {
    "text": "บันทึกเพียงว่าปวดท้องแล้วนัดตามรอบ",
    "rationale": "การบันทึกเช่นนี้ตัดข้อมูลสำคัญอย่างลักษณะเลือดออกไป"
   },
   {
    "text": "คิดว่าอุจจาระดำเกิดจากธาตุเหล็กเสมอโดยไม่ถามประวัติยา",
    "rationale": "หน้ามืดร่วมกับถ่ายดำหลังใช้ NSAID ต้องประเมินเลือดออก โดยเฉพาะเมื่อไม่มีข้อมูลยืนยันว่าใช้เหล็ก"
   }
  ],
  "correct": 0,
  "clinicalNote": "อุจจาระดำคล้ายยางมะตอยร่วมกับหน้ามืดอาจบ่งเลือดออกทางเดินอาหาร การใช้ NSAID เพิ่มความเสี่ยง ต้องส่งฉุกเฉินโดยไม่รอผลเลือด",
  "issues": [
   "ประเด็นความปลอดภัยสูง ต้องให้ผู้เชี่ยวชาญประเมินความเร่งด่วนและความสอดคล้องกับแนวทางประเทศไทย"
  ],
  "independentApproval": false
 },
 "ple-12-06": {
  "id": "ple-12-06",
  "sourceId": "ple",
  "title": "ซีดในผู้รับประทานอาหารจากพืช",
  "pages": "272–273",
  "topic": "ระบบเลือด",
  "skill": "ประเมินและรวบรวมข้อมูล",
  "sourceUnit": "บท 12 ระบบเลือด · ข้อ 39–40",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "NICE NG239 · Vitamin B12 deficiency in over 16s",
    "locator": "1.2 Recognising vitamin B12 deficiency — Box 1 symptoms, Box 2 risk factors; 1.3 Diagnosing vitamin B12 deficiency",
    "url": "https://www.nice.org.uk/guidance/ng239/chapter/Recommendations"
   },
   {
    "title": "NHLBI · Iron-deficiency anemia",
    "locator": "How is iron-deficiency anemia diagnosed? — CBC, iron studies and looking for blood loss",
    "url": "https://www.nhlbi.nih.gov/health/anemia/iron-deficiency-anemia"
   }
  ],
  "key": "ple-12-06",
  "prompt": "ผู้รับประทานอาหารจากพืชระยะยาวมีอ่อนเพลีย ควรประเมินอะไรเพิ่มเติมก่อนสรุปสาเหตุ",
  "options": [
   {
    "text": "เริ่มธาตุเหล็กก่อนแล้วใช้การตอบสนองแทนการประเมินทั้งหมด",
    "rationale": "การปรับยาโดยไม่หาสาเหตุอาจพลาดการเสียเลือดหรือภาวะซีดชนิดอื่น"
   },
   {
    "text": "ประเมินโภชนาการและผลตรวจที่แยกภาวะขาดวิตามินบี 12 ธาตุเหล็ก และสาเหตุอื่น",
    "rationale": "อาหารที่มีแหล่งวิตามินบี 12 น้อยเป็นปัจจัยเสี่ยง แต่ความอ่อนเพลียอย่างเดียวระบุสาเหตุไม่ได้ ควรถามเรื่องอาหารเสริมหรืออาหารเติมวิตามินและพิจารณาตรวจตามอาการและปัจจัยเสี่ยง"
   },
   {
    "text": "ระบุว่าขาดวิตามินบีสิบสองแน่จากรูปแบบอาหารเพียงอย่างเดียว",
    "rationale": "อาหารจากพืชเป็นปัจจัยเสี่ยงหนึ่ง ต้องตรวจยืนยันและแยกภาวะขาดสารอาหารอื่น"
   },
   {
    "text": "ถือว่าเหนื่อยทุกชนิดเกิดจากขาดเหล็ก",
    "rationale": "ความเหนื่อยเกิดได้จากหลายระบบและภาวะซีดก็มีหลายสาเหตุ"
   }
  ],
  "correct": 1,
  "clinicalNote": "อาหารที่มีแหล่งวิตามินบี 12 น้อยเป็นปัจจัยเสี่ยง แต่ความอ่อนเพลียอย่างเดียวระบุสาเหตุไม่ได้ ควรถามเรื่องอาหารเสริมหรืออาหารเติมวิตามินและพิจารณาตรวจตามอาการและปัจจัยเสี่ยง",
  "issues": [],
  "independentApproval": false
 },
 "ple-12-07": {
  "id": "ple-12-07",
  "sourceId": "ple",
  "title": "โครงสร้างวิตามินบี 12 ในภาพห้าตัวเลือก",
  "pages": "269",
  "topic": "ระบบเลือด",
  "skill": "ตรวจสอบภาพและหลักฐาน",
  "sourceUnit": "บท 12 ระบบเลือด · ข้อ 25 · PDF หน้า 269 (เลขพิมพ์ 264)",
  "status": "needs-review",
  "verification": "needs-review",
  "refs": [
   {
    "title": "NIH PubChem · Search by Chemical Structure or Formula",
    "url": "https://pubchem.ncbi.nlm.nih.gov/docs/structure-search",
    "locator": "Starting Points · Identity search using a chemical structure; ใช้เทียบเอกลักษณ์โครงสร้างภายหลังจัดทำภาพใหม่"
   }
  ],
  "key": "ple-12-07",
  "prompt": "เมื่อร่างข้อระบุโครงสร้างวิตามินบี 12 ผู้ตรวจจะยืนยันโครงสร้างแต่ละตัวเลือกและความคมชัดของภาพที่มีสิทธิ์ใช้ด้วยวิธีใด?",
  "options": [
   {
    "text": "ขยายภาพเพื่อทวนรายละเอียดของพันธะ",
    "rationale": "จุดทวนสอบสำหรับอาจารย์ผู้ออกข้อใหม่ เพื่อลดความคลาดเคลื่อนเมื่อวางคำถามเทียบกับภาพ"
   },
   {
    "text": "ตรวจภาพชุดใหม่ในขนาดที่ผู้เรียนจะเห็น",
    "rationale": "จุดทวนสอบก่อนใช้จริง เพื่อยืนยันความชัดเจนของสื่อและความเป็นคำตอบเดียวในโจทย์ใหม่"
   },
   {
    "text": "ตรวจโครงสร้างอ้างอิงของวิตามิน",
    "rationale": "จุดทวนสอบสำหรับอาจารย์ผู้ออกข้อใหม่ เพื่อระบุว่าผู้เรียนต้องสังเกตลักษณะใด"
   },
   {
    "text": "เทียบภาพทั้งห้าแยกรายตัวเลือก",
    "rationale": "จุดทวนสอบสำหรับผู้ตรวจอิสระ เพื่อตรวจว่าข้อมูลของข้อหนึ่งไม่ถูกนำมาโยงกับอีกข้อ"
   }
  ],
  "correct": null,
  "clinicalNote": "หน้า 268 เป็นข้อความ ส่วนข้อ 25 หน้า 269 แสดงภาพห้าตัวเลือก ภาพหนึ่งซับซ้อนและมีรายละเอียดพิมพ์เล็ก ผู้เชี่ยวชาญต้องทวนพันธะและการจับคู่แต่ละตัวเลือกหลังจัดทำภาพใหม่",
  "issues": [
   "ตรวจเอกสารต้นฉบับจากภาพจริงแล้ว ภาพอ่านได้",
   "รอภาพใหม่ที่มีสิทธิ์ใช้และการตรวจจับคู่โจทย์กับตัวเลือกโดยอาจารย์อิสระก่อนกำหนดเฉลย",
   "ไม่คัดลอกภาพ ตัวอักษรเฉลย หรือหมายเหตุเขียนมือจากต้นฉบับ"
  ],
  "independentApproval": false
 },
 "ple-13-01": {
  "id": "ple-13-01",
  "sourceId": "ple",
  "title": "เลือกหลักฐานสำหรับยาที่ไวต่อแสง",
  "pages": "284",
  "topic": "ความคงตัวและบรรจุภัณฑ์",
  "skill": "ความคงตัวและบรรจุภัณฑ์",
  "sourceUnit": "บท 13 ข้อ 1, 3 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "ICH Q1 — Stability Testing of Drug Substances and Drug Products",
    "url": "https://ich.org/guidelines/q1-stability-testing-of-drug-substances-and-drug-products/",
    "locator": "Stability data, storage conditions and photostability of drug products"
   },
   {
    "title": "Q1B Photostability Testing of New Active Substances and Medicinal Products",
    "url": "https://www.ema.europa.eu/en/documents/scientific-guideline/ich-q-1-b-photostability-testing-new-active-substances-and-medicinal-products-step-5_en.pdf#page=7",
    "locator": "Q1B, testing immediate pack / marketing pack"
   }
  ],
  "key": "ple-13-01",
  "prompt": "ทีมพัฒนายาพบว่าแสงทำให้ตัวยาเสื่อม ก่อนยืนยันบรรจุภัณฑ์สำหรับจำหน่าย หลักฐานใดตอบปัญหาได้ตรงที่สุด",
  "options": [
   {
    "text": "ใช้ผลทดสอบน้ำหนักเม็ดยาเพียงอย่างเดียว",
    "rationale": "น้ำหนักคงเดิมได้แม้สารสำคัญสลาย"
   },
   {
    "text": "ยืนยันจากสีเข้มของกล่องโดยไม่ทดสอบ",
    "rationale": "สีที่เห็นไม่ได้บอกผลต่อคุณภาพของผลิตภัณฑ์ทั้งหมด"
   },
   {
    "text": "ทดสอบผลิตภัณฑ์ภายใต้แสงตามแนวทาง แล้วประเมินการป้องกันของบรรจุภัณฑ์ที่จะใช้จริง",
    "rationale": "ผลทดสอบเชื่อมคุณสมบัติของทั้งยาและบรรจุภัณฑ์เข้ากับการป้องกันแสง"
   },
   {
    "text": "วัดความแข็งของฝาปิดเท่านั้น",
    "rationale": "ข้อมูลนี้บอกความทนทางกล ไม่วัดผลจากแสง"
   }
  ],
  "correct": 2,
  "clinicalNote": "ควรตรวจข้อกำหนดของตำรับและภาชนะจริงก่อนนำข้อสรุปไปใช้กับผู้ป่วย",
  "issues": [],
  "independentApproval": false
 },
 "ple-13-02": {
  "id": "ple-13-02",
  "sourceId": "ple",
  "title": "แบ่งยาเม็ดออกฤทธิ์นานได้หรือไม่",
  "pages": "285–287",
  "topic": "ความปลอดภัยในการปรับรูปแบบยา",
  "skill": "ความปลอดภัยในการปรับรูปแบบยา",
  "sourceUnit": "บท 13 ข้อ 7, 15 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Tablet Splitting | FDA",
    "url": "https://www.fda.gov/drugs/buying-using-medicine-safely/tablet-splitting",
    "locator": "How to know if a tablet can be split"
   }
  ],
  "key": "ple-13-02",
  "prompt": "ผู้ป่วยคิดว่าจะหักยาเม็ดออกฤทธิ์นานเพื่อกลืนง่ายขึ้น เภสัชกรควรตรวจสิ่งใดก่อนให้คำแนะนำ",
  "options": [
   {
    "text": "ลักษณะที่เม็ดยาแตกได้ด้วยมือ",
    "rationale": "ความสามารถในการหักไม่ยืนยันปริมาณหรือการปลดปล่อยที่เหมาะสม"
   },
   {
    "text": "เอกสารกำกับยาของผลิตภัณฑ์ตรงรุ่นว่ารองรับการแบ่งและคงการปลดปล่อยหรือไม่",
    "rationale": "ยาแต่ละรูปแบบอาจมีข้อกำหนดต่างกัน แม้ชื่อสารสำคัญเหมือนกัน"
   },
   {
    "text": "จำนวนเม็ดในแผง",
    "rationale": "จำนวนเม็ดไม่บ่งบอกการควบคุมการปลดปล่อย"
   },
   {
    "text": "สีของเม็ดยากับเม็ดรุ่นก่อน",
    "rationale": "สีไม่ได้ยืนยันสมรรถนะหลังแบ่ง"
   }
  ],
  "correct": 1,
  "clinicalNote": "หากข้อมูลไม่รองรับการแบ่ง ให้ประสานผู้สั่งเพื่อหารูปแบบหรือความแรงอื่น",
  "issues": [],
  "independentApproval": false
 },
 "ple-14-01": {
  "id": "ple-14-01",
  "sourceId": "ple",
  "title": "ตะกอนแน่นที่ก้นขวด",
  "pages": "306–308",
  "topic": "ความสม่ำเสมอของยาน้ำแขวนตะกอน",
  "skill": "ความสม่ำเสมอของยาน้ำแขวนตะกอน",
  "sourceUnit": "บท 14 ข้อ 21–27 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Oral Solutions and Suspensions (8/94) | FDA",
    "url": "https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/inspection-guides/oral-solutions-and-suspensions-894",
    "locator": "sections V–VIII, uniformity and sampling"
   }
  ],
  "key": "ple-14-01",
  "prompt": "เมื่อเขย่ายาแขวนตะกอนตามฉลากแล้ว ยังมีก้อนแน่นติดก้นขวดและของเหลวด้านบนใส จะทำอย่างไรกับขวดนี้ก่อนจ่าย",
  "options": [
   {
    "text": "เขียนฉลากให้ผู้ป่วยเพิ่มปริมาตรต่อครั้ง",
    "rationale": "ไม่ทราบการกระจายของสาร จึงแก้ด้วยการเพิ่มปริมาตรไม่ได้"
   },
   {
    "text": "ตวงเฉพาะส่วนใสเพราะไม่มีสิ่งปนเปื้อน",
    "rationale": "ส่วนใสอาจมีตัวยาต่างจากความแรงที่ระบุ"
   },
   {
    "text": "แยกขวดนี้เพื่อตรวจสอบความสามารถในการกระจายตัวและความสม่ำเสมอของขนาดยา",
    "rationale": "ตะกอนที่ไม่กระจายคืนอาจทำให้แต่ละปริมาตรมีปริมาณยาไม่แน่นอน"
   },
   {
    "text": "เพิ่มน้ำร้อนให้ก้อนแตก",
    "rationale": "การเปลี่ยนสูตรและอุณหภูมิไม่มีข้อมูลรองรับ"
   }
  ],
  "correct": 2,
  "clinicalNote": "การเกิดตะกอนที่เขย่าแล้วกระจายกลับได้ต่างจากการจับก้อนถาวร",
  "issues": [],
  "independentApproval": false
 },
 "ple-14-02": {
  "id": "ple-14-02",
  "sourceId": "ple",
  "title": "คำนวณ HLB ของส่วนผสมจากสัดส่วนโดยน้ำหนัก",
  "pages": "310–327",
  "topic": "การคำนวณค่า HLB",
  "skill": "การคำนวณค่า HLB",
  "sourceUnit": "บท 14 ข้อ 33–34; บท 15 ข้อ 32 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Emulsions and creams — Chapter 27",
    "url": "https://library.uniq.edu.iq/storage/books/file/Pharmaceutics/1668413210Aulton2022.pdf#page=490",
    "locator": "Aulton's Pharmaceutics, chapter 27 — Calculation of ratio of emulsifier to produce a particular required HLB value"
   }
  ],
  "key": "ple-14-02",
  "prompt": "โจทย์กำหนดสารก่ออิมัลชัน A มี HLB = 6 และ B มี HLB = 14 ผสม A:B ในอัตรา 1:3 โดยน้ำหนัก ค่าประมาณ HLB ของส่วนผสมเป็นเท่าใด",
  "options": [
   {
    "text": "12",
    "rationale": "สัดส่วนเป็น ¼ กับ ¾ คำนวณ 6×0.25+14×0.75 = 12"
   },
   {
    "text": "8",
    "rationale": "ใช้สัดส่วนของ A กับ B กลับกัน"
   },
   {
    "text": "10",
    "rationale": "เป็นค่าเฉลี่ยเมื่อทั้งสองมีน้ำหนักเท่ากัน"
   },
   {
    "text": "20",
    "rationale": "เป็นผลบวกของสองค่าโดยไม่ได้ถ่วงน้ำหนัก"
   }
  ],
  "correct": 0,
  "clinicalNote": "ค่าประมาณ HLB ช่วยเลือกสูตรเพื่อทดลอง ไม่ได้ยืนยันว่าอิมัลชันคงตัว ตำราใช้ประกอบสมการเฉพาะทาง",
  "issues": [],
  "independentApproval": false
 },
 "ple-15-01": {
  "id": "ple-15-01",
  "sourceId": "ple",
  "title": "ครีมสองรุ่นให้ลักษณะไม่เหมือนกัน",
  "pages": "321–331",
  "topic": "ความคงตัวของยากึ่งแข็ง",
  "skill": "ความคงตัวของยากึ่งแข็ง",
  "sourceUnit": "บท 15 ข้อ 12, 39 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Physicochemical and Structural (Q3) Characterization of Topical Drug Products Submitted in ANDAs | FDA",
    "url": "https://www.fda.gov/regulatory-information/search-fda-guidance-documents/physicochemical-and-structural-q3-characterization-topical-drug-products-submitted-andas",
    "locator": "Physicochemical and structural characterization; microstructure"
   }
  ],
  "key": "ple-15-01",
  "prompt": "ระหว่างการติดตามคุณภาพ ครีมหนึ่งรุ่นแยกเป็นชั้นและกระจายกลับไม่ได้ ข้อสรุปใดเหมาะสมก่อนดำเนินการต่อ",
  "options": [
   {
    "text": "บันทึกเป็นความผิดปกติทางกายภาพและประเมินคุณภาพตามเกณฑ์ของผลิตภัณฑ์",
    "rationale": "การแยกชั้นบอกปัญหาทางโครงสร้าง แต่ไม่ให้ข้อมูลสารสำคัญครบทุกมิติ"
   },
   {
    "text": "ลักษณะภายนอกเพียงอย่างเดียวพิสูจน์ว่าตัวยาสลายทางเคมี",
    "rationale": "ต้องอาศัยการทดสอบทางเคมีจึงจะได้ข้อสรุปนั้น"
   },
   {
    "text": "ปล่อยผ่านถ้าฉลากยังอ่านได้",
    "rationale": "ฉลากไม่ได้ทดแทนข้อกำหนดด้านเนื้อครีม"
   },
   {
    "text": "ยืนยันว่าปลอดเชื้อจากการไม่เห็นจุดดำ",
    "rationale": "การดูด้วยตาเปล่าไม่ใช่การตรวจจุลชีววิทยา"
   }
  ],
  "correct": 0,
  "clinicalNote": "แยกการประเมินโครงสร้างผลิตภัณฑ์ออกจากการประเมินความแรงและการปนเปื้อน",
  "issues": [],
  "independentApproval": false
 },
 "ple-15-02": {
  "id": "ple-15-02",
  "sourceId": "ple",
  "title": "อธิบายวิธีใช้ยาหยอดตาขวดหลายครั้ง",
  "pages": "323",
  "topic": "การป้องกันการปนเปื้อน",
  "skill": "การป้องกันการปนเปื้อน",
  "sourceUnit": "บท 15 ข้อ 18 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "US FDA — VEVYE prescribing information",
    "url": "https://www.accessdata.fda.gov/drugsatfda_docs/label/2025/217469s007lbl.pdf#page=6",
    "locator": "Patient information: Risk of Contamination"
   }
  ],
  "key": "ple-15-02",
  "prompt": "ระหว่างสาธิตใช้ยาหยอดตาขวดหลายครั้ง ผู้ใช้จะวางปลายขวดชิดขนตาเพื่อเล็งให้ตรง ควรแนะนำอย่างไร",
  "options": [
   {
    "text": "ถือปลายขวดให้ห่างจากดวงตา เปลือกตา และพื้นผิวอื่นขณะหยอด",
    "rationale": "ช่วยลดโอกาสนำสิ่งปนเปื้อนกลับเข้าไปในขวด"
   },
   {
    "text": "ใช้ขวดร่วมกันได้ถ้าเป็นตัวยาเดียวกัน",
    "rationale": "เพิ่มความเสี่ยงต่อการปนเปื้อนข้ามคน"
   },
   {
    "text": "ปล่อยให้สัมผัสได้ถ้ามีสารกันเสีย",
    "rationale": "สารกันเสียไม่ทำให้การสัมผัสปลายขวดปลอดความเสี่ยง"
   },
   {
    "text": "ล้างปลายขวดด้วยน้ำประปาก่อนใช้",
    "rationale": "น้ำประปาไม่ได้ผ่านการควบคุมความปราศจากเชื้อของยาตา"
   }
  ],
  "correct": 0,
  "clinicalNote": "วันทิ้งหลังเปิดขึ้นกับฉลากของผลิตภัณฑ์นั้น ไม่กำหนดเป็นจำนวนวันสากล",
  "issues": [],
  "independentApproval": false
 },
 "ple-15-03": {
  "id": "ple-15-03",
  "sourceId": "ple",
  "title": "เลือกเนื้อผลิตภัณฑ์สำหรับทากลางวัน",
  "pages": "328",
  "topic": "เลือกพาหะตามความต้องการผู้ใช้",
  "skill": "เลือกพาหะตามความต้องการผู้ใช้",
  "sourceUnit": "บท 15 ข้อ 35 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Emollients — NHS",
    "url": "https://www.nhs.uk/tests-and-treatments/emollients/",
    "locator": "Types of emollients; creams and ointments"
   }
  ],
  "key": "ple-15-03",
  "prompt": "ผู้มีผิวแห้งต้องทำงานเอกสารระหว่างวัน ต้องการผลิตภัณฑ์เพิ่มความชุ่มชื้นที่เกลี่ยง่ายและไม่มันมาก เมื่อเทียบผลิตภัณฑ์ที่เหมาะกับผิวและไม่มีส่วนประกอบที่เคยแพ้ ควรเริ่มพูดถึงแบบใด",
  "options": [
   {
    "text": "ยาฆ่าเชื้อราทุกชนิด",
    "rationale": "ยังไม่มีข้อมูลบ่งชี้การติดเชื้อรา"
   },
   {
    "text": "ผลิตภัณฑ์ฆ่าเชื้อสำหรับทำความสะอาดพื้นผิว",
    "rationale": "ไม่ได้ระบุใช้เป็น emollient บนผิวแห้ง"
   },
   {
    "text": "ขี้ผึ้งมันมากเท่านั้นเพราะผลิตภัณฑ์อื่นไม่มีผล",
    "rationale": "ขี้ผึ้งช่วยลดการสูญเสียน้ำได้ดีแต่ไม่จำเป็นต้องเหมาะที่สุดในบริบทนี้"
   },
   {
    "text": "ครีมให้ความชุ่มชื้นซึ่งโดยทั่วไปมันน้อยกว่ายาขี้ผึ้ง",
    "rationale": "ลักษณะเนื้อและความสะดวกในการใช้ตรงกับความต้องการกลางวัน"
   }
  ],
  "correct": 3,
  "clinicalNote": "หากผิวแห้งมากหรือมีการอักเสบต้องประเมินสภาพผิวเพิ่มเติม ร่างไม่อ้างว่ารูปแบบครีมทุกชนิดมีความชุ่มชื้นเท่ากัน",
  "issues": [],
  "independentApproval": false
 },
 "ple-15-04": {
  "id": "ple-15-04",
  "sourceId": "ple",
  "title": "สงสัยแก้วหูทะลุขณะถามหายาละลายขี้หู",
  "pages": "328–329",
  "topic": "คัดกรองก่อนจ่ายยาหยอดหู",
  "skill": "คัดกรองก่อนจ่ายยาหยอดหู",
  "sourceUnit": "บท 15 ข้อ 36 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Perforated eardrum - NHS",
    "url": "https://www.nhs.uk/conditions/perforated-eardrum/",
    "locator": "Things you can do if you have a perforated eardrum"
   }
  ],
  "key": "ple-15-04",
  "prompt": "ผู้รับบริการมีปวดหู การได้ยินลดลง และมีน้ำไหลจากหูหลังบาดเจ็บ ต้องการซื้อยาหยอดละลายขี้หูมาใช้เอง ก่อนจัดยาเภสัชกรควรทำอย่างไร",
  "options": [
   {
    "text": "แนะนำให้ประเมินการบาดเจ็บของแก้วหูโดยบุคลากรทางการแพทย์และงดหยอดยาเอง",
    "rationale": "อาการหลังบาดเจ็บชวนสงสัยแก้วหูทะลุ ต้องประเมินก่อนใช้ผลิตภัณฑ์ทางหู"
   },
   {
    "text": "ให้หยอดทันทีเพื่อทำให้ขี้หูนิ่ม",
    "rationale": "ยังไม่ยืนยันว่าอาการเกิดจากขี้หูอุดตัน"
   },
   {
    "text": "ให้เริ่มใช้แล้วล้างหูแรง ๆ",
    "rationale": "การหยอดหรือล้างโดยไม่ประเมินอาจเพิ่มความเสี่ยง"
   },
   {
    "text": "แนะนำแหย่สำลีลึกจนถึงแก้วหู",
    "rationale": "เพิ่มความเสี่ยงบาดเจ็บในช่องหู"
   }
  ],
  "correct": 0,
  "clinicalNote": "ร่างต่อยอดคำถามยาหยอดหูในเล่มโดยเพิ่มสัญญาณที่ต้องส่งต่อ ไม่เสนอวิธีปรุงยาหยอดใช้เอง",
  "issues": [],
  "independentApproval": false
 },
 "ple-16-01": {
  "id": "ple-16-01",
  "sourceId": "ple",
  "title": "ตรวจสมการสอบเทียบก่อนรายงานผล",
  "pages": "346–354",
  "topic": "การคำนวณความเข้มข้นจากการดูดกลืนแสง",
  "skill": "การคำนวณความเข้มข้นจากการดูดกลืนแสง",
  "sourceUnit": "บท 16 ข้อ 1, 27–28 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "IUPAC - Beer–Lambert law (B00626)",
    "url": "https://goldbook.iupac.org/terms/view/B00626",
    "locator": "Beer–Lambert law A = εcl"
   }
  ],
  "key": "ple-16-01",
  "prompt": "สารมาตรฐานให้สมการ A = 0.020 × C โดย C มีหน่วย mg/L และค่าตัดแกนเป็นศูนย์ ตัวอย่างที่เจือจาง 5 เท่าให้ A = 0.40 ภายในช่วงสอบเทียบ ความเข้มข้นในตัวอย่างก่อนเจือจางเป็นเท่าใด",
  "options": [
   {
    "text": "500 mg/L",
    "rationale": "คูณค่าการเจือจางซ้ำหลังจากย้อนกลับเป็นตัวอย่างเดิมแล้ว"
   },
   {
    "text": "100 mg/L",
    "rationale": "0.40 ÷ 0.020 = 20 mg/L ในหลอดที่วัด แล้วคูณ 5 ได้ 100 mg/L"
   },
   {
    "text": "20 mg/L",
    "rationale": "เป็นความเข้มข้นของสารละลายที่นำไปวัดเท่านั้น"
   },
   {
    "text": "4 mg/L",
    "rationale": "นี่ไม่ใช่ผลจากการหาร A ด้วยความชันแล้วคูณ dilution factor"
   }
  ],
  "correct": 1,
  "clinicalNote": "ตัวเลขในร่างเป็นตัวอย่างใหม่ที่กำหนดช่วงเชิงเส้นหน่วยชัดเจน ไม่ใช้ค่าตัวเลขจากรูปเก่าที่ยืนยันแกนไม่ได้",
  "issues": [],
  "independentApproval": false
 },
 "ple-16-02": {
  "id": "ple-16-02",
  "sourceId": "ple",
  "title": "ตรวจเลขชี้กำลังของ pH",
  "pages": "354",
  "topic": "พีเอชและแอ็กทิวิตี",
  "skill": "พีเอชและแอ็กทิวิตี",
  "sourceUnit": "บท 16 ข้อ 26 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "IUPAC - pH (P04524)",
    "url": "https://goldbook.iupac.org/terms/view/P04524",
    "locator": "Definition of pH in terms of activity"
   }
  ],
  "key": "ple-16-02",
  "prompt": "หาก pH ของตัวอย่างเท่ากับ 4.00 ค่าแอ็กทิวิตีสัมพัทธ์ของ H⁺ ตามนิยาม pH เท่ากับเท่าใด",
  "options": [
   {
    "text": "4×10⁻¹⁴",
    "rationale": "ค่าคงตัวของน้ำไม่ใช่วิธีหาค่านี้จาก pH"
   },
   {
    "text": "0.4",
    "rationale": "pH ใช้มาตราส่วนลอการิทึม จึงไม่ใช่การเลื่อนจุดทศนิยม"
   },
   {
    "text": "10⁻⁴",
    "rationale": "จาก pH = −log₁₀ a(H⁺) จึงได้ a(H⁺) = 10⁻⁴"
   },
   {
    "text": "10⁴",
    "rationale": "สลับเครื่องหมายของเลขชี้กำลัง"
   }
  ],
  "correct": 2,
  "clinicalNote": "ใช้คำว่าแอ็กทิวิตีสัมพัทธ์เพื่อไม่เท่ากับความเข้มข้นโดยไม่มีสมมติฐาน",
  "issues": [],
  "independentApproval": false
 },
 "ple-16-03": {
  "id": "ple-16-03",
  "sourceId": "ple",
  "title": "ความแปรปรวนต่ำบอกอะไร",
  "pages": "356–357",
  "topic": "การทวนสอบวิธีวิเคราะห์",
  "skill": "การทวนสอบวิธีวิเคราะห์",
  "sourceUnit": "บท 16 ข้อ 36–39 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "ICH Q2(R2) Guideline",
    "url": "https://database.ich.org/sites/default/files/ICH_Q2%28R2%29_Guideline_2023_1130.pdf",
    "locator": "ICH Q2(R2), precision and repeatability"
   }
  ],
  "key": "ple-16-03",
  "prompt": "วิเคราะห์ตัวอย่างเดียวซ้ำภายใต้เงื่อนไขเดียวกัน พบว่าผลใกล้กันมาก แต่ทุกค่าต่ำกว่าค่าอ้างอิงที่เชื่อถือได้ ข้อใดอธิบายได้ดีที่สุด",
  "options": [
   {
    "text": "พิสูจน์ช่วงเชิงเส้นแล้ว",
    "rationale": "วัดเพียงระดับเดียวไม่เพียงพอต่อการประเมินช่วง"
   },
   {
    "text": "มีความจำเพาะแล้ว",
    "rationale": "ต้องพิจารณาการรบกวนขององค์ประกอบอื่นแยกต่างหาก"
   },
   {
    "text": "ความเที่ยงภายใต้เงื่อนไขทำซ้ำดี แต่อาจมีความเอนเอียง",
    "rationale": "การกระจายแคบและความต่างจากค่าอ้างอิงวัดคนละคุณสมบัติ"
   },
   {
    "text": "ความถูกต้องสูงเพราะค่าใกล้กัน",
    "rationale": "การใกล้กันเป็นการเปรียบเทียบระหว่างผลซ้ำ ไม่ใช่การเทียบค่าอ้างอิง"
   }
  ],
  "correct": 2,
  "clinicalNote": "ร่างไม่ใช้เกณฑ์ S/N หรือจำนวนจุดสอบเทียบสากลกับทุกวิธี",
  "issues": [],
  "independentApproval": false
 },
 "ple-17-01": {
  "id": "ple-17-01",
  "sourceId": "ple",
  "title": "เด็กมีน้ำร้อนลวกที่แขน",
  "pages": "360",
  "topic": "ปฐมพยาบาลแผลลวก",
  "skill": "ปฐมพยาบาลแผลลวก",
  "sourceUnit": "บท 17 ข้อ 2 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Burns and scalds - NHS",
    "url": "https://www.nhs.uk/conditions/Burns-and-scalds/",
    "locator": "First aid — cooling the injury"
   }
  ],
  "key": "ple-17-01",
  "prompt": "ผู้ดูแลพาเด็กมาที่ร้านยาทันทีหลังน้ำร้อนลวกแขนเล็กน้อยและถามหาสมุนไพร สิ่งที่ควรทำก่อนพิจารณาผลิตภัณฑ์คือข้อใด",
  "options": [
   {
    "text": "ประคบน้ำแข็งลงบนผิวโดยตรง",
    "rationale": "ความเย็นจัดอาจทำให้เนื้อเยื่อเสียหายเพิ่ม"
   },
   {
    "text": "เจาะตุ่มพอง",
    "rationale": "เพิ่มความเสี่ยงบาดเจ็บและติดเชื้อ"
   },
   {
    "text": "ลดความร้อนด้วยน้ำไหลเย็นพอเหมาะประมาณ 20 นาที แล้วประเมินขนาด ตำแหน่ง ความลึกและเหตุส่งต่อ",
    "rationale": "ควรเริ่มการปฐมพยาบาลทันที และระวังการเสียความร้อนของเด็ก"
   },
   {
    "text": "ทาน้ำมันหนา ๆ ให้เร็ว",
    "rationale": "ชั้นไขมันอาจเก็บความร้อน"
   }
  ],
  "correct": 2,
  "clinicalNote": "ร่างเปลี่ยนจากการจับคู่ชื่อสมุนไพรเป็นการเลือกการดูแลเบื้องต้นที่มีหลักฐาน",
  "issues": [],
  "independentApproval": false
 },
 "ple-17-02": {
  "id": "ple-17-02",
  "sourceId": "ple",
  "title": "ผื่นเป็นตุ่มน้ำรอบดวงตา",
  "pages": "360",
  "topic": "คัดกรองก่อนแนะนำสมุนไพร",
  "skill": "คัดกรองก่อนแนะนำสมุนไพร",
  "sourceUnit": "บท 17 ข้อ 3 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Shingles - NHS",
    "url": "https://www.nhs.uk/conditions/shingles/?src=conditionswidget",
    "locator": "When to get help and antiviral treatment"
   }
  ],
  "key": "ple-17-02",
  "prompt": "ผู้มารับบริการมีผื่นตุ่มน้ำเป็นแนวข้างเดียวที่หน้าผากใกล้ตาและปวด อยากใช้ยาสมุนไพรเอง สิ่งที่ควรจัดการก่อนคืออะไร",
  "options": [
   {
    "text": "จัดให้ได้รับการประเมินทางการแพทย์เร่งด่วนในวันนั้น",
    "rationale": "งูสวัดบริเวณดวงตาอาจกระทบการมองเห็นและมีการรักษาที่ต้องพิจารณาเร็ว"
   },
   {
    "text": "แนะนำใช้ครีมชนิดเดียวกันกับทุกบริเวณรวมถึงในตา",
    "rationale": "ผลิตภัณฑ์ทาผิวไม่ได้ออกแบบสำหรับใช้ในตา"
   },
   {
    "text": "แนะนำรอให้ผื่นตกสะเก็ดแล้วจึงตรวจ",
    "rationale": "เสี่ยงชะลอการประเมินการเกี่ยวข้องของดวงตา"
   },
   {
    "text": "ยืนยันชนิดโรคจากสีผื่นอย่างเดียว",
    "rationale": "ตำแหน่ง อาการ และการตรวจตามีความสำคัญ"
   }
  ],
  "correct": 0,
  "clinicalNote": "โจทย์ให้ประเมินความเร่งด่วนของผื่นใกล้ตา ไม่ครอบคลุมการสั่งยา",
  "issues": [],
  "independentApproval": false
 },
 "ple-17-03": {
  "id": "ple-17-03",
  "sourceId": "ple",
  "title": "นอนไม่หลับต่อเนื่องและอยากลองผลิตภัณฑ์ธรรมชาติ",
  "pages": "360",
  "topic": "ทบทวนหลักฐานสมุนไพรและการนอน",
  "skill": "ทบทวนหลักฐานสมุนไพรและการนอน",
  "sourceUnit": "บท 17 ข้อ 4 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Sleep Disorders and Complementary Health Approaches: Usefulness and Safety | NCCIH",
    "url": "https://www.nccih.nih.gov/health/sleep-disorders-and-complementary-health-approaches",
    "locator": "What do we know about complementary approaches for sleep disorders?"
   }
  ],
  "key": "ple-17-03",
  "prompt": "ผู้ใหญ่มีปัญหานอนหลับมาหลายสัปดาห์และต้องการกินสมุนไพรทุกคืน คำถามใดช่วยตัดสินใจได้ปลอดภัยที่สุด",
  "options": [
   {
    "text": "สีของบรรจุภัณฑ์ตรงกับภาพโฆษณาหรือไม่",
    "rationale": "ไม่ตอบสาเหตุหรือผลกระทบของการนอนไม่หลับ"
   },
   {
    "text": "สมุนไพรราคาแพงที่สุดคืออะไร",
    "rationale": "ราคาไม่บอกประสิทธิผลหรือความเสี่ยง"
   },
   {
    "text": "อยากใช้กี่แคปซูลโดยไม่ต้องตรวจส่วนประกอบ",
    "rationale": "ต้องทราบส่วนประกอบและบริบทก่อนพิจารณา"
   },
   {
    "text": "อาการเป็นมานานเท่าใด กระทบชีวิตอย่างไร ใช้ยา สารกระตุ้นหรืออาหารเสริมอะไร และมีอาการอื่นใด",
    "rationale": "ช่วยหาปัจจัยที่เกี่ยวข้อง ประเมินอันตรกิริยาและความจำเป็นต้องส่งต่อ"
   }
  ],
  "correct": 3,
  "clinicalNote": "ไม่ได้อนุมานว่ายาพืชใดใช้รักษา insomnia ได้ดีเพียงเพราะปรากฏในเฉลยเดิม",
  "issues": [],
  "independentApproval": false
 },
 "ple-17-04": {
  "id": "ple-17-04",
  "sourceId": "ple",
  "title": "ผู้ดูแลต้องการถ่ายพยาธิให้เด็ก",
  "pages": "360",
  "topic": "ความปลอดภัยของสมุนไพรในเด็ก",
  "skill": "ความปลอดภัยของสมุนไพรในเด็ก",
  "sourceUnit": "บท 17 ข้อ 5 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "The selection and use of essential medicines2023We",
    "url": "https://iris.who.int/bitstream/handle/10665/371091/WHO-MHP-HPS-EML-2023.03-eng.pdf?sequence=1#page=9",
    "locator": "Anthelmintics §6.1.1"
   },
   {
    "title": "กองผลิตภัณฑ์สมุนไพร",
    "url": "https://herbal.fda.moph.go.th/drug-list/drug-list02",
    "locator": "ทะเบียนประกาศบัญชียาหลักแห่งชาติด้านสมุนไพรและฉบับแก้ไข"
   }
  ],
  "key": "ple-17-04",
  "prompt": "ผู้ดูแลต้องการให้เด็กกินผลิตภัณฑ์พืชพื้นบ้านเพื่อกำจัดพยาธิ โดยยังไม่ทราบชนิดของพยาธิหรือส่วนประกอบที่แน่นอน เภสัชกรควรเริ่มอย่างไร",
  "options": [
   {
    "text": "ให้ผู้ดูแลผสมผลิตภัณฑ์หลายชนิดเพื่อครอบคลุมพยาธิ",
    "rationale": "เพิ่มความเสี่ยงและไม่ระบุเป้าหมาย"
   },
   {
    "text": "ให้ปริมาณเท่าผู้ใหญ่เพราะเป็นพืช",
    "rationale": "ความเป็นธรรมชาติไม่ยืนยันความปลอดภัยในเด็ก"
   },
   {
    "text": "ประเมินอายุ อาการ ความเสี่ยง และประวัติก่อนเลือกแนวทางที่มีหลักฐานหรือส่งตรวจ",
    "rationale": "การเลือกวิธีรักษาขึ้นกับชนิดพยาธิ ความเหมาะสมในเด็ก และบริบท"
   },
   {
    "text": "ยืนยันว่าพยาธิทุกชนิดใช้ยาชนิดเดียวกัน",
    "rationale": "วิธีรักษาขึ้นกับชนิดและสถานการณ์"
   }
  ],
  "correct": 2,
  "clinicalNote": "ร่างไม่ชี้นำให้ใช้พืชที่มีความเสี่ยงสูงและไม่มีระบบขนาดยาที่ตรวจสอบได้ในเด็ก",
  "issues": [],
  "independentApproval": false
 },
 "ple-17-05": {
  "id": "ple-17-05",
  "sourceId": "ple",
  "title": "คลื่นไส้ตลอดวันและถามหาขิง",
  "pages": "363",
  "topic": "การประเมินอาการก่อนเลือกสมุนไพร",
  "skill": "การประเมินอาการก่อนเลือกสมุนไพร",
  "sourceUnit": "บท 17 ข้อ 16 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Ginger: Usefulness and Safety | NCCIH",
    "url": "https://www.nccih.nih.gov/health/ginger",
    "locator": "What Do We Know About Effectiveness? Safety"
   }
  ],
  "key": "ple-17-05",
  "prompt": "ผู้รับบริการคลื่นไส้ตลอดวัน ถามว่าขิงจะช่วยได้แน่หรือไม่ คำตอบใดเหมาะสม",
  "options": [
   {
    "text": "รับรองว่าขิงได้ผลเท่ากันกับทุกสาเหตุ",
    "rationale": "หลักฐานแตกต่างตามชนิดและสาเหตุของอาการคลื่นไส้"
   },
   {
    "text": "รับรองว่าปลอดภัยแม้ใช้ร่วมยาทุกชนิด",
    "rationale": "ควรสอบถามยาร่วมและผลิตภัณฑ์ที่ใช้"
   },
   {
    "text": "เลือกความเข้มข้นสูงที่สุดเสมอ",
    "rationale": "ขนาดสูงไม่ได้รับประกันประสิทธิผลหรือความปลอดภัย"
   },
   {
    "text": "ถามหาสาเหตุ อาการอันตราย ความเป็นไปได้ของการตั้งครรภ์และยาที่ใช้ แล้วประเมินว่าจำเป็นต้องพบแพทย์หรือไม่",
    "rationale": "ช่วยเลือกข้อมูลที่ตรงกับผู้รับบริการก่อนพิจารณาขิง"
   }
  ],
  "correct": 3,
  "clinicalNote": "หลักฐานของขิงกับอาการคลื่นไส้บางภาวะไม่รองรับการเหมารวมทุกสาเหตุ",
  "issues": [],
  "independentApproval": false
 },
 "ple-17-06": {
  "id": "ple-17-06",
  "sourceId": "ple",
  "title": "ผื่นลมพิษและเสียงเปลี่ยนระหว่างเข้าค่าย",
  "pages": "363",
  "topic": "แยกลมพิษจากภาวะแพ้รุนแรง",
  "skill": "แยกลมพิษจากภาวะแพ้รุนแรง",
  "sourceUnit": "บท 17 ข้อ 18 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Anaphylaxis - NHS",
    "url": "https://www.nhs.uk/conditions/anaphylaxis/",
    "locator": "Symptoms and emergency treatment"
   }
  ],
  "key": "ple-17-06",
  "prompt": "หลังรับประทานอาหารที่ค่าย นักเรียนมีผื่นนูนคันทั่วตัว ตามด้วยเสียงแหบและหายใจติดขัด เจ้าหน้าที่ควรทำสิ่งใดก่อน",
  "options": [
   {
    "text": "ทาสมุนไพรเฉพาะผื่นแล้วรอดู",
    "rationale": "ไม่จัดการการคุกคามทางเดินหายใจ"
   },
   {
    "text": "ให้เดินกลับห้องพักเอง",
    "rationale": "ผู้ป่วยอาจทรุดอย่างรวดเร็ว"
   },
   {
    "text": "ป้อนน้ำจำนวนมาก",
    "rationale": "การกลืนอาจไม่ปลอดภัย"
   },
   {
    "text": "เรียกบริการแพทย์ฉุกเฉินทันทีและใช้ปากกาอะดรีนาลีนที่ผู้ป่วยได้รับตามแผนฉุกเฉินถ้ามี",
    "rationale": "ผื่นร่วมกับอาการทางเดินหายใจเข้าได้กับภาวะแพ้รุนแรง"
   }
  ],
  "correct": 3,
  "clinicalNote": "เป็นสถานการณ์สมมติที่เพิ่มสัญญาณอันตรายเพื่อแยกจากลมพิษเฉพาะผิวหนังในคำถามเก่า",
  "issues": [],
  "independentApproval": false
 },
 "ple-17-07": {
  "id": "ple-17-07",
  "sourceId": "ple",
  "title": "ผู้ป่วยขอครีมผสมเพื่อรักษากลาก",
  "pages": "365",
  "topic": "ให้คำปรึกษาเรื่องผื่นสงสัยเชื้อรา",
  "skill": "ให้คำปรึกษาเรื่องผื่นสงสัยเชื้อรา",
  "sourceUnit": "บท 17 ข้อ 25 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Treatment of Ringworm | Ringworm | CDC",
    "url": "https://www.cdc.gov/ringworm/treatment/index.html",
    "locator": "Treatment by location; avoiding corticosteroids"
   }
  ],
  "key": "ple-17-07",
  "prompt": "ผู้ใหญ่มีผื่นวงขอบลอกและต้องการซื้อครีมสเตียรอยด์ทาเองเพราะเชื่อว่าจะรักษากลากได้ คำแนะนำใดเหมาะสม",
  "options": [
   {
    "text": "ทาผลิตภัณฑ์ระคายผิวเพื่อทดสอบชนิดเชื้อ",
    "rationale": "ไม่ใช่การวินิจฉัยที่เหมาะสม"
   },
   {
    "text": "ทาสเตียรอยด์เดี่ยวจนผื่นหายโดยไม่ต้องประเมิน",
    "rationale": "อาจทำให้การติดเชื้อรารุนแรงหรือดูผิดแบบ"
   },
   {
    "text": "ใช้ครีมเดียวกันสำหรับเล็บ หนังศีรษะ และผิวหนังทุกกรณี",
    "rationale": "ตำแหน่งที่ต่างกันอาจต้องรักษาต่างกัน"
   },
   {
    "text": "ประเมินตำแหน่ง ความกว้างและลักษณะผื่น เลี่ยงสเตียรอยด์สำหรับผื่นที่สงสัยกลาก และพิจารณายาต้านเชื้อราหรือส่งตรวจ",
    "rationale": "ตำแหน่งและความรุนแรงมีผลต่อการเลือกวิธีรักษา"
   }
  ],
  "correct": 3,
  "clinicalNote": "ไม่รับรองการใช้ผลิตภัณฑ์สมุนไพรจากชื่อพืชเพียงอย่างเดียว",
  "issues": [],
  "independentApproval": false
 },
 "ple-17-08": {
  "id": "ple-17-08",
  "sourceId": "ple",
  "title": "เลือกหลักฐานก่อนพัฒนาผลิตภัณฑ์บรรเทาปวดจากสมุนไพร",
  "pages": "367",
  "topic": "ประเมินหลักฐานของผลิตภัณฑ์สมุนไพร",
  "skill": "ประเมินหลักฐานของผลิตภัณฑ์สมุนไพร",
  "sourceUnit": "บท 17 ข้อ 38–39 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Safe Use of Complementary Health Products and Practices | NCCIH",
    "url": "https://www.nccih.nih.gov/health/safety",
    "locator": "Safe use of nutritional approaches and discussions with healthcare providers"
   },
   {
    "title": "กองผลิตภัณฑ์สมุนไพร",
    "url": "https://herbal.fda.moph.go.th/drug-list/drug-list02",
    "locator": "ทะเบียนประกาศบัญชียาหลักแห่งชาติด้านสมุนไพรและฉบับแก้ไข"
   }
  ],
  "key": "ple-17-08",
  "prompt": "ทีมพัฒนาต้องการใช้ผลวิจัยของผลิตภัณฑ์สมุนไพรชนิดหนึ่งมาอ้างประโยชน์ของยาทาตัวใหม่ ข้อมูลใดควรตรวจให้ตรงกันก่อน",
  "options": [
   {
    "text": "เฉพาะข้อความที่ใช้ในสื่อโฆษณา",
    "rationale": "ข้อความการตลาดไม่ได้ยืนยันวิธีวิจัยหรือความปลอดภัย"
   },
   {
    "text": "ชนิดพืช ส่วนที่ใช้ ลักษณะสารสกัด สูตร รูปแบบใช้ ประชากรและผลลัพธ์จากหลักฐาน",
    "rationale": "ความต่างของผลิตภัณฑ์หรือวิธีใช้ทำให้เทียบประสิทธิผลและความปลอดภัยไม่ได้โดยตรง"
   },
   {
    "text": "เฉพาะชื่อไทยของพืช",
    "rationale": "ชื่อสามัญเดียวอาจมีความแตกต่างทั้งชนิดพืชและสารเตรียม"
   },
   {
    "text": "เฉพาะสีและกลิ่นของผลิตภัณฑ์",
    "rationale": "ไม่ได้ยืนยันองค์ประกอบหรือขนาดที่ศึกษา"
   }
  ],
  "correct": 1,
  "clinicalNote": "การออกข้อสอบไม่รับรองการใช้สูตรหรือขนาดใดในผู้ป่วยจริง",
  "issues": [],
  "independentApproval": false
 },
 "ple-18-01": {
  "id": "ple-18-01",
  "sourceId": "ple",
  "title": "ค้นหน้าที่ของผู้รับอนุญาตเมื่อเปลี่ยนการดำเนินกิจการ",
  "pages": "374–377",
  "topic": "สืบค้นกฎหมายยาไทย",
  "skill": "สืบค้นกฎหมายยาไทย",
  "sourceUnit": "บท 18 ข้อ 1, 11, 15–16 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "สำนักงานคณะกรรมการอาหารและยา กองยา",
    "url": "https://drug.fda.moph.go.th/drug-act/drug-act-2510/",
    "locator": "ดาวน์โหลดฉบับประมวลจากสำนักงานคณะกรรมการกฤษฎีกา"
   }
  ],
  "key": "ple-18-01",
  "prompt": "ผู้ประกอบการกำลังเลิกกิจการร้านยาและต้องการยืนยันหน้าที่ตามกฎหมาย แหล่งใดควรใช้ประกอบคำตอบก่อนกำหนดเส้นตายเฉพาะกรณี",
  "options": [
   {
    "text": "วันที่ร้านข้างเคียงเคยแจ้งเลิก",
    "rationale": "เป็นประสบการณ์เฉพาะราย"
   },
   {
    "text": "เฉลยนักศึกษาฉบับเก่าเพียงแหล่งเดียว",
    "rationale": "อาจไม่รวมข้อแก้ไขหรือวิธีดำเนินการของหน่วยงาน"
   },
   {
    "text": "ข้อความประชาสัมพันธ์สินค้าจากผู้ผลิต",
    "rationale": "ไม่ใช่แหล่งกฎหมายการอนุญาต"
   },
   {
    "text": "พระราชบัญญัติยาฉบับที่มีผลใช้บังคับ กฎหมายลำดับรอง และแนวทางของหน่วยอนุญาตที่รับผิดชอบพื้นที่",
    "rationale": "ต้องตรวจสถานะการใช้บังคับและหน่วยที่มีอำนาจกับกรณีจริง"
   }
  ],
  "correct": 3,
  "clinicalNote": "จงตรวจมาตราและวันที่ใช้บังคับ ณ วันเกิดเหตุ ร่างนี้ไม่กำหนดเส้นตายตัวเลขจากข้อสอบเก่า",
  "issues": [],
  "independentApproval": false
 },
 "ple-18-02": {
  "id": "ple-18-02",
  "sourceId": "ple",
  "title": "ผู้แสดงตนเป็นเภสัชกรยังสอบขึ้นทะเบียนไม่ผ่าน",
  "pages": "376–378",
  "topic": "ตรวจสิทธิการปฏิบัติวิชาชีพ",
  "skill": "ตรวจสิทธิการปฏิบัติวิชาชีพ",
  "sourceUnit": "บท 18 ข้อ 13, 17–18 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "พระราชบัญญัติ",
    "url": "https://www.pharmacycouncil.org/download_file.php?file=3E9F7C16BD1CDEA78F8E2EEA72DFDFBE&h=7361&itemid=2520#page=8",
    "locator": "มาตรา 28 และข้อยกเว้นในมาตราเดียวกัน"
   },
   {
    "title": "สำนักงานคณะกรรมการอาหารและยา กองยา",
    "url": "https://drug.fda.moph.go.th/manual-establishment-lic/gpp-1",
    "locator": "คู่มือการตรวจประเมิน GPP สำหรับร้านขายยาแผนปัจจุบัน (ข.ย.1) · หน้าเผยแพร่คู่มือ GPP Guideline และ Manual; ใช้ประกอบการอ่าน พ.ร.บ.วิชาชีพเภสัชกรรม มาตรา 28"
   }
  ],
  "key": "ple-18-02",
  "prompt": "ร้านยาพบว่าบุคคลซึ่งยังไม่ได้รับใบอนุญาตแสดงตนเป็นเภสัชกรและจ่ายยาโดยลำพัง ร้านควรตรวจและดำเนินการอย่างไร",
  "options": [
   {
    "text": "ยอมรับคำยืนยันของผู้ขายยาโดยไม่ตรวจรายชื่อ",
    "rationale": "คำบอกไม่ยืนยันสถานะใบอนุญาต"
   },
   {
    "text": "ดูเพียงว่าบุคคลนั้นเคยเรียนเภสัชศาสตร์หรือไม่",
    "rationale": "การศึกษากับการมีสิทธิประกอบวิชาชีพเป็นคนละเงื่อนไข"
   },
   {
    "text": "หยุดการจ่ายยาโดยลำพัง ตรวจสถานะผู้ประกอบวิชาชีพและจัดผู้มีสิทธิดูแลก่อนดำเนินต่อ",
    "rationale": "มาตรา 28 ห้ามผู้ไม่มีสิทธิประกอบวิชาชีพหรือแสดงว่ามีสิทธิ กรณีเป็นการปฏิบัติโดยลำพัง"
   },
   {
    "text": "ให้ลงชื่อเภสัชกรคนก่อนแทน",
    "rationale": "เอกสารจะระบุผู้ปฏิบัติไม่ตรงกับผู้ดำเนินการจริง"
   }
  ],
  "correct": 2,
  "clinicalNote": "ไม่เหมารวมกิจกรรมที่กฎหมายยกเว้น เช่น การศึกษาภายใต้การควบคุมตามเงื่อนไข",
  "issues": [],
  "independentApproval": false
 },
 "ple-18-03": {
  "id": "ple-18-03",
  "sourceId": "ple",
  "title": "ตรวจสถานะทรามาดอลเมื่อพบเฉลยเก่า",
  "pages": "378–379",
  "topic": "การจัดประเภทตามกฎหมายปัจจุบัน",
  "skill": "การจัดประเภทตามกฎหมายปัจจุบัน",
  "sourceUnit": "บท 18 ข้อ 20–21 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "ราชกิจจานุเบกษา ประกาศกระทรวงสาธารณสุข เรื่อง ยาควบคุมพิเศษ ฉบับที่ 57",
    "url": "https://ratchakitcha.soc.go.th/documents/77153.pdf",
    "locator": "ข้อ 1 กำหนดวันใช้บังคับ และข้อ 2 เพิ่มลำดับ (99) เฉพาะยาเดี่ยวชนิดรับประทาน"
   },
   {
    "title": "สำนักงานคณะกรรมการอาหารและยา กองยา",
    "url": "https://drug.fda.moph.go.th/announcement-ministry/category/specially-controlled-drug/",
    "locator": "บัญชีรายชื่อยาควบคุมพิเศษ รายการ (99) ฉบับที่ 57 ยาเดี่ยวชนิดรับประทาน"
   },
   {
    "title": "ราชกิจจานุเบกษา – ช่องทางการจำหน่ายยาทรามาดอลตำรับยาเดี่ยวชนิดรับประทาน",
    "url": "https://ratchakitcha.soc.go.th/documents/87137.pdf",
    "locator": "ข้อ 2 (1)–(3) เงื่อนไขช่องทางสำหรับผู้รับใบสำคัญการขึ้นทะเบียนตำรับ"
   }
  ],
  "key": "ple-18-03",
  "prompt": "นักศึกษาต้องทำบันทึกประเภทของ tramadol ตำรับยาเดี่ยวชนิดรับประทานในไทย ณ 10 ธันวาคม 2569 ควรบันทึกว่าอะไร",
  "options": [
   {
    "text": "ยาควบคุมพิเศษ ตามประกาศกระทรวงสาธารณสุข ฉบับที่ 57 ลำดับ (99)",
    "rationale": "ประกาศระบุเฉพาะตำรับยาเดี่ยวชนิดรับประทาน และพ้นระยะรอใช้บังคับแล้ว"
   },
   {
    "text": "ยาตามคำตอบในข้อสอบเก่าที่อิงเพียงข้อจำกัดอายุและจำนวน",
    "rationale": "ละเลยประกาศใหม่ที่เปลี่ยนประเภทของตำรับนี้"
   },
   {
    "text": "ยาสามัญประจำบ้านสำหรับทุกความแรง",
    "rationale": "ไม่ตรงกับประกาศจำแนกยา"
   },
   {
    "text": "ยาไม่มีการจัดประเภทหากเป็นยาสามัญชื่อทางเคมี",
    "rationale": "ชื่อสามัญไม่ยกเว้นกฎหมาย"
   }
  ],
  "correct": 0,
  "clinicalNote": "ข้อสรุปจำกัดเฉพาะชนิดตำรับที่ระบุ ต้องตรวจข้อกำหนดช่องทางและการบันทึกเพิ่มเติมตามประกาศของ อย. ไม่ขยายสถานะนี้ไปยังสูตรผสมโดยอัตโนมัติ",
  "issues": [
   "เฉลยเก่าระบุประเภทและข้อจำกัดตามกฎในอดีต การใช้ตอบแทนประกาศปัจจุบันทำให้เกิดความคลาดเคลื่อน"
  ],
  "independentApproval": false
 },
 "ple-18-04": {
  "id": "ple-18-04",
  "sourceId": "ple",
  "title": "มีเลขทะเบียนยาแล้วใช้ข้อความโฆษณาใดก็ได้หรือไม่",
  "pages": "375–383",
  "topic": "การโฆษณาขายยาและการตรวจข้อความ",
  "skill": "การโฆษณาขายยาและการตรวจข้อความ",
  "sourceUnit": "บท 18 ข้อ 7, 23, 25, 37 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "สำนักงานคณะกรรมการอาหารและยา กองยา",
    "url": "https://drug.fda.moph.go.th/sale-faq/qa-04/",
    "locator": "ขั้นตอนขออนุญาตโฆษณาขายยา"
   },
   {
    "title": "สำนักงานคณะกรรมการอาหารและยา กองยา",
    "url": "https://drug.fda.moph.go.th/drug-act/drug-act-2510/",
    "locator": "ดาวน์โหลดฉบับประมวลจากสำนักงานคณะกรรมการกฤษฎีกา"
   }
  ],
  "key": "ple-18-04",
  "prompt": "ผู้จัดทำสื่ออ้างว่ามีเลขทะเบียนตำรับยาแล้ว จึงใช้ข้อความโฆษณาขายยาต่อประชาชนได้ทันที เภสัชกรควรตอบอย่างไร",
  "options": [
   {
    "text": "ตรวจข้อจำกัดการโฆษณาของผลิตภัณฑ์ สื่อและกลุ่มผู้รับ รวมถึงการขออนุญาตข้อความเมื่อเข้าเกณฑ์",
    "rationale": "การขึ้นทะเบียนตำรับกับการอนุญาตโฆษณาเป็นคนละการพิจารณา"
   },
   {
    "text": "ใช้ได้เสมอถ้าไม่ระบุราคา",
    "rationale": "การไม่พิมพ์ราคาไม่ได้ยกเว้นการกำกับโฆษณา"
   },
   {
    "text": "เปลี่ยนเป็นรูปภาพทั้งหมดเพื่อหลีกการตรวจ",
    "rationale": "รูปแบบสื่อไม่ทำให้ข้อความอ้างสรรพคุณถูกต้อง"
   },
   {
    "text": "อ้างประสบการณ์ใช้ยาแทนหลักฐานและการอนุญาต",
    "rationale": "ประสบการณ์ส่วนบุคคลไม่ทดแทนการพิจารณาของผู้อนุญาต"
   }
  ],
  "correct": 0,
  "clinicalNote": "ก่อนเผยแพร่ต้องตรวจข้อห้ามและสิทธิในการโฆษณาของตำรับและสื่อจริง",
  "issues": [],
  "independentApproval": false
 },
 "ple-18-05": {
  "id": "ple-18-05",
  "sourceId": "ple",
  "title": "ผู้มารับบริการถามหา isotretinoin ชนิดรับประทาน",
  "pages": "382",
  "topic": "ความปลอดภัยของยาในผู้ที่อาจตั้งครรภ์",
  "skill": "ความปลอดภัยของยาในผู้ที่อาจตั้งครรภ์",
  "sourceUnit": "บท 18 ข้อ 35 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Updated measures for pregnancy prevention during retinoid use",
    "url": "https://www.ema.europa.eu/en/documents/press-release/updated-measures-pregnancy-prevention-during-retinoid-use_en.pdf#page=2",
    "locator": "Oral retinoids — pregnancy and pregnancy prevention"
   }
  ],
  "key": "ple-18-05",
  "prompt": "ผู้มารับบริการอาจกำลังตั้งครรภ์และต้องการเริ่ม isotretinoin ชนิดรับประทานจากยาที่เหลือของคนรู้จัก สิ่งใดเหมาะสมที่สุด",
  "options": [
   {
    "text": "แนะนำครึ่งขนาดแทน",
    "rationale": "ขนาดที่ต่ำลงไม่ได้ยกเลิกความเสี่ยงต่อทารก"
   },
   {
    "text": "ให้เริ่มยาแล้วจึงตรวจครรภ์ภายหลัง",
    "rationale": "อาจเกิดความเสี่ยงต่อทารกก่อนทราบผล"
   },
   {
    "text": "แนะนำไม่ให้เริ่มยาเองและส่งประเมินกับผู้สั่งยาเรื่องการตั้งครรภ์และแผนรักษาที่ปลอดภัย",
    "rationale": "oral isotretinoin มีอันตรายต่อทารกและห้ามใช้ขณะตั้งครรภ์"
   },
   {
    "text": "ให้รับยาโดยดูความรุนแรงของสิวเพียงอย่างเดียว",
    "rationale": "ไม่ประเมินข้อห้ามหรือโอกาสตั้งครรภ์"
   }
  ],
  "correct": 2,
  "clinicalNote": "ประเมินหน้าที่ตามกฎหมายไทยแยกจากหลักความปลอดภัยทางคลินิก ร่างนี้ไม่กล่าวโทษหรือจัดประเภทกำกับของผลิตภัณฑ์ไทยจากฉลากต่างประเทศ",
  "issues": [],
  "independentApproval": false
 },
 "ple-18-06": {
  "id": "ple-18-06",
  "sourceId": "ple",
  "title": "พบผลิตภัณฑ์ที่ข้อมูลบนฉลากไม่ตรงกับระบบ อย.",
  "pages": "380–381",
  "topic": "ตรวจสอบแหล่งและสถานะทะเบียนยา",
  "skill": "ตรวจสอบแหล่งและสถานะทะเบียนยา",
  "sourceUnit": "บท 18 ข้อ 26, 30, 32 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "สำนักงานคณะกรรมการอาหารและยา",
    "url": "https://www.fda.moph.go.th/e-serivice/products-verify/",
    "locator": "ตรวจสอบการอนุญาต สถานที่/ผลิตภัณฑ์สุขภาพ"
   },
   {
    "title": "สำนักงานคณะกรรมการอาหารและยา กองยา",
    "url": "https://drug.fda.moph.go.th/drug-act/drug-act-2510/",
    "locator": "ดาวน์โหลดฉบับประมวลจากสำนักงานคณะกรรมการกฤษฎีกา"
   }
  ],
  "key": "ple-18-06",
  "prompt": "ระหว่างตรวจรับยา พบว่าเลขทะเบียนที่พิมพ์บนฉลากค้นได้แต่ชื่อยาหรือผู้รับอนุญาตไม่ตรงกับสินค้าจริง ข้อใดเป็นการจัดการที่ตรวจสอบย้อนกลับได้",
  "options": [
   {
    "text": "ถือว่าถูกต้องเพราะมีตัวเลขตรงรูปแบบ",
    "rationale": "รูปแบบตัวเลขไม่ยืนยันตัวผลิตภัณฑ์"
   },
   {
    "text": "พักการรับหรือจ่าย แยกล็อต เก็บข้อมูลฉลาก และทวนสอบกับ อย. หรือหน่วยงานที่เกี่ยวข้อง",
    "rationale": "ทวนได้ทั้งข้อมูลผู้อนุญาต ผลิตภัณฑ์และหลักฐานของล็อตที่พบ"
   },
   {
    "text": "ออกใบยืนยันเองจากชื่อการค้าบนกล่อง",
    "rationale": "ข้อมูลจากตัวสินค้าไม่ใช่การตรวจจากแหล่งอิสระ"
   },
   {
    "text": "เปลี่ยนฉลากให้ตรงกับฐานข้อมูลก่อนขาย",
    "rationale": "การแก้ฉลากเองไม่ได้แก้แหล่งที่มาหรือข้อสงสัยด้านกฎหมาย"
   }
  ],
  "correct": 1,
  "clinicalNote": "สถานะผลิตภัณฑ์ต้องอ้างรายการจริง ณ วันที่ค้น การตรวจพบความไม่ตรงกันยังไม่พอที่จะฟันธงโทษของบุคคลใด",
  "issues": [],
  "independentApproval": false
 },
 "ple-19-01": {
  "id": "ple-19-01",
  "sourceId": "ple",
  "title": "วิธีคัดผู้เข้าร่วมสำคัญกว่าเวลาตรวจเลือด",
  "pages": "389",
  "topic": "จำแนกรูปแบบการศึกษา",
  "skill": "จำแนกรูปแบบการศึกษา",
  "sourceUnit": "บท 19 ข้อ 1–3 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Designing and Conducting Analytic Studies in the Field | Field Epi Manual | CDC",
    "url": "https://www.cdc.gov/field-epi-manual/php/chapters/design-conduct-analyze-field-studies.html",
    "locator": "Study designs for testing hypotheses; case-control vs cohort"
   }
  ],
  "key": "ple-19-01",
  "prompt": "ผู้วิจัยตั้งต้นจากทะเบียน เลือกกลุ่มที่แพทย์วินิจฉัยโรคผิวหนังแล้วและกลุ่มเปรียบเทียบที่ไม่มีโรค ก่อนย้อนทบทวนการได้รับสารก่อนวันที่วินิจฉัย รูปแบบการศึกษาคือข้อใด",
  "options": [
   {
    "text": "การศึกษาแบบ case-control",
    "rationale": "ผู้เข้าร่วมถูกเลือกตามสถานะโรค แล้วจึงเปรียบเทียบประวัติสัมผัส"
   },
   {
    "text": "การทดลองสุ่ม",
    "rationale": "ไม่มีผู้วิจัยจัดสรรการได้รับสาร"
   },
   {
    "text": "การติดตามไปข้างหน้าแบบ cohort",
    "rationale": "ไม่ได้เริ่มจากกลุ่มที่จำแนกตามการได้รับสาร"
   },
   {
    "text": "การศึกษาเชิงนิเวศ",
    "rationale": "หน่วยข้อมูลเป็นบุคคล ไม่ใช่ข้อมูลรวมรายพื้นที่"
   }
  ],
  "correct": 0,
  "clinicalNote": "การวัดข้อมูลในวันเดียวไม่ได้ตัดสินรูปแบบวิจัยโดยลำพัง ต้องพิจารณาหลักการสุ่มตัวอย่างและจุดเริ่มต้นของการศึกษา",
  "issues": [
   "ต้นฉบับข้อ 1 ผสมการคัดตามโรคกับการวัดวิตามินในวันวินิจฉัยจึงกำกวม ร่างระบุลำดับการคัดเลือกและช่วงสัมผัสชัดเจน"
  ],
  "independentApproval": false
 },
 "ple-19-02": {
  "id": "ple-19-02",
  "sourceId": "ple",
  "title": "ตัดสินผลการทดลองจากขอบเขตความไม่ด้อยกว่า",
  "pages": "390",
  "topic": "แปลผลการทดลองแบบไม่ด้อยกว่า",
  "skill": "แปลผลการทดลองแบบไม่ด้อยกว่า",
  "sourceUnit": "บท 19 ข้อ 4–5 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Non-Inferiority Clinical Trials | FDA",
    "url": "https://www.fda.gov/regulatory-information/search-fda-guidance-documents/non-inferiority-clinical-trials",
    "locator": "Choosing and interpreting a non-inferiority margin"
   }
  ],
  "key": "ple-19-02",
  "prompt": "กำหนดขอบเขตไม่ด้อยกว่าล่วงหน้าไว้ที่ −5 จุดร้อยละ สำหรับผลต่างอัตราหาย ยาใหม่ลบยามาตรฐาน เมื่อค่ามากกว่าดีกว่า ผลต่างประมาณ −1 จุดร้อยละ และช่วงเชื่อมั่น 95% เท่ากับ −3 ถึง +2 ข้อสรุปใดสอดคล้องที่สุดเมื่อเงื่อนไขการทดลองถูกต้อง",
  "options": [
   {
    "text": "สรุปอะไรไม่ได้เพราะช่วงคร่อมศูนย์",
    "rationale": "เกณฑ์ความไม่ด้อยกว่าอยู่ที่ −5 ไม่ใช่ศูนย์"
   },
   {
    "text": "ยาใหม่เหนือกว่าแน่นอน",
    "rationale": "ขอบล่างยังต่ำกว่าศูนย์"
   },
   {
    "text": "ให้ผลเท่ากันทุกคน",
    "rationale": "ช่วงเชื่อมั่นของผลเฉลี่ยไม่ได้พิสูจน์ผลรายบุคคล"
   },
   {
    "text": "สนับสนุนความไม่ด้อยกว่าตามขอบเขตนี้ แต่ยังไม่แสดงว่าเหนือกว่า",
    "rationale": "ขอบล่างสูงกว่า −5 ส่วนช่วงยังคร่อมศูนย์"
   }
  ],
  "correct": 3,
  "clinicalNote": "ต้องกำหนดขอบเขตที่มีความหมายทางคลินิกและแผนวิเคราะห์ก่อนเห็นผล",
  "issues": [],
  "independentApproval": false
 },
 "ple-19-03": {
  "id": "ple-19-03",
  "sourceId": "ple",
  "title": "วัดความสัมพันธ์ในงานวิจัยไมเกรน",
  "pages": "391",
  "topic": "แปล odds ratio",
  "skill": "แปล odds ratio",
  "sourceUnit": "บท 19 ข้อ 8–10 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Designing and Conducting Analytic Studies in the Field | Field Epi Manual | CDC",
    "url": "https://www.cdc.gov/field-epi-manual/php/chapters/design-conduct-analyze-field-studies.html",
    "locator": "Study designs for testing hypotheses; case-control vs cohort"
   }
  ],
  "key": "ple-19-03",
  "prompt": "ทีมวิจัยเลือกวัยรุ่นที่เป็นไมเกรนและกลุ่มเปรียบเทียบที่ไม่เป็นไมเกรน แล้วทบทวนประวัติความเครียด พบ odds ratio 2.25 การอธิบายใดตรงที่สุด",
  "options": [
   {
    "text": "odds ของประวัติความเครียดในกลุ่มไมเกรนเป็น 2.25 เท่าของกลุ่มเปรียบเทียบ",
    "rationale": "เป็นการเปรียบเทียบ odds ของการสัมผัสตามการออกแบบ case-control"
   },
   {
    "text": "ผู้มีความเครียดเกิดไมเกรนเพิ่มขึ้นแน่นอน 125 รายต่อร้อยคน",
    "rationale": "ไม่ได้ประมาณความเสี่ยงสัมบูรณ์จากการเลือกคนตามสถานะโรค"
   },
   {
    "text": "ความเครียดทำให้เกิดไมเกรนแน่นอน",
    "rationale": "ความสัมพันธ์ไม่พิสูจน์เหตุผลโดยตัวเอง"
   },
   {
    "text": "ความชุกในประชากรเพิ่มเป็น 2.25 เท่า",
    "rationale": "สัดส่วนกรณีโรคกำหนดจากการคัดเลือก จึงไม่ใช่ความชุกประชากร"
   }
  ],
  "correct": 0,
  "clinicalNote": "การทดสอบและช่วงเชื่อมั่นต้องพิจารณาว่าข้อมูลจับคู่หรือไม่และปรับปัจจัยกวนตามแบบวิจัย",
  "issues": [],
  "independentApproval": false
 },
 "ple-19-04": {
  "id": "ple-19-04",
  "sourceId": "ple",
  "title": "เปรียบเทียบผลเมื่อผู้เข้าร่วมคนเดียวได้รับสองวิธี",
  "pages": "392",
  "topic": "เลือกการทดสอบสำหรับข้อมูลจับคู่",
  "skill": "เลือกการทดสอบสำหรับข้อมูลจับคู่",
  "sourceUnit": "บท 19 ข้อ 12–14 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "1. Exploratory Data Analysis",
    "url": "https://www.itl.nist.gov/div898/handbook/toolaids/pff/E-Handbook.pdf#page=2056",
    "locator": "Paired observations and paired-sample t test"
   }
  ],
  "key": "ple-19-04",
  "prompt": "ผู้วิจัยสุ่มใช้ครีม A และ B คนละแขนในอาสาสมัครแต่ละคน วัดพื้นที่รอยแดงเป็นตัวเลขต่อเนื่อง สมมติความแตกต่างภายในคนมีการกระจายใกล้ปกติ สถิติใดเหมาะกับการเปรียบเทียบค่าเฉลี่ย",
  "options": [
   {
    "text": "Paired t-test",
    "rationale": "ทดสอบค่าเฉลี่ยผลต่างภายในบุคคลโดยให้แต่ละคนเป็นหนึ่งคู่"
   },
   {
    "text": "Pearson correlation เพียงอย่างเดียว",
    "rationale": "ความสัมพันธ์ระหว่างสองค่าต่างจากการทดสอบผลต่างเฉลี่ย"
   },
   {
    "text": "Chi-square test",
    "rationale": "พื้นที่เป็นตัวเลขต่อเนื่อง ไม่ใช่ความถี่จำแนกกลุ่ม"
   },
   {
    "text": "Unpaired t-test",
    "rationale": "ละเลยการจับคู่ที่เกิดจากแขนทั้งสองของคนเดียวกัน"
   }
  ],
  "correct": 0,
  "clinicalNote": "เงื่อนไขของการแจกแจงใช้กับผลต่างของคู่ และแต่ละคู่ควรเป็นอิสระต่อกัน",
  "issues": [],
  "independentApproval": false
 },
 "ple-20-01": {
  "id": "ple-20-01",
  "sourceId": "ple",
  "title": "พบใบสั่ง gemfibrozil ในผู้ใช้ simvastatin",
  "pages": "400",
  "topic": "ป้องกันอันตรกิริยาระหว่างยา",
  "skill": "ป้องกันอันตรกิริยาระหว่างยา",
  "sourceUnit": "บท 20 ข้อ 1 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "SIMVASTATIN- simvastatin tablet, film coated",
    "url": "https://dailymed.nlm.nih.gov/dailymed/getFile.cfm?setid=462cc021-2c48-4665-b9a9-f293d153fb03&type=pdf#page=10",
    "locator": "Contraindications section 4; drug interactions section 7"
   }
  ],
  "key": "ple-20-01",
  "prompt": "ผู้ป่วยใช้ simvastatin อยู่ประจำและนำใบสั่ง gemfibrozil ใหม่มารับยา เภสัชกรควรทำอย่างไร",
  "options": [
   {
    "text": "จ่ายทั้งสองเมื่อผู้ป่วยไม่เคยปวดกล้ามเนื้อ",
    "rationale": "การไม่มีอาการในอดีตไม่ลบความเสี่ยงใหม่"
   },
   {
    "text": "ให้แยกเวลาสองชั่วโมงแล้วจ่ายตามเดิม",
    "rationale": "การแยกเวลาอย่างเดียวไม่ทำให้ข้อห้ามใช้ร่วมหมดไป"
   },
   {
    "text": "พักการจ่ายยาคู่ดังกล่าวและติดต่อผู้สั่งเพื่อพิจารณาแผนที่เหมาะสม",
    "rationale": "ฉลาก simvastatin ระบุการใช้กับ gemfibrozil เป็นข้อห้าม เนื่องจากเพิ่มความเสี่ยงกล้ามเนื้อผิดปกติและ rhabdomyolysis"
   },
   {
    "text": "แนะนำเพิ่มขนาด simvastatin เพื่อชดเชย",
    "rationale": "ไม่แก้อันตรกิริยาและเพิ่มความเสี่ยง"
   }
  ],
  "correct": 2,
  "clinicalNote": "ตรวจชื่อและขนาดยา โรคร่วม ยาร่วม และความจำเป็นของแต่ละรายการกับผู้สั่งก่อนเสนอทางเลือก",
  "issues": [],
  "independentApproval": false
 },
 "ple-20-02": {
  "id": "ple-20-02",
  "sourceId": "ple",
  "title": "คำนวณค่า CrCl เมื่อโจทย์กำหนดน้ำหนักที่ใช้แล้ว",
  "pages": "401",
  "topic": "คำนวณ creatinine clearance",
  "skill": "คำนวณ creatinine clearance",
  "sourceUnit": "บท 20 ข้อ 7 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Prescribing medicines in renal impairment: using the appropriate estimate of renal function to avoid the risk of adverse drug reactions - GOV.UK",
    "url": "https://www.gov.uk/drug-safety-update/prescribing-medicines-in-renal-impairment-using-the-appropriate-estimate-of-renal-function-to-avoid-the-risk-of-adverse-drug-reactions",
    "locator": "When to use Cockcroft–Gault; extremes of muscle mass and body size"
   }
  ],
  "key": "ple-20-02",
  "prompt": "แบบฝึกคำนวณกำหนดให้ใช้สูตร Cockcroft–Gault ในผู้หญิงอายุ 52 ปี น้ำหนักที่เลือกใช้ในสมการ 60 kg, SCr คงที่ 1.0 mg/dL ใช้ตัวคูณ 0.85 ผลลัพธ์ใกล้เคียงเท่าใด",
  "options": [
   {
    "text": "73.3 mL/min",
    "rationale": "ค่านี้ยังไม่ได้คูณ 0.85"
   },
   {
    "text": "62.3 mL/min/1.73 m²",
    "rationale": "หน่วยที่ปรับตามพื้นที่ผิวกายไม่ใช่ผลลัพธ์ของสมการนี้"
   },
   {
    "text": "62.3 mL/min",
    "rationale": "(140−52)×60÷(72×1.0)×0.85 = 62.33"
   },
   {
    "text": "44.0 mL/min",
    "rationale": "ไม่เป็นผลของสมการตามข้อมูลที่กำหนด"
   }
  ],
  "correct": 2,
  "clinicalNote": "นี่คือแบบฝึกเลข มิใช่ขนาดยาสำหรับผู้ป่วยจริง การเลือกน้ำหนักและวิธีประเมินไตต้องดูรูปร่าง ความคงที่ของไต และฉลากยาที่จะใช้",
  "issues": [
   "ข้อเดิมใช้ผู้ป่วยตัวเตี้ยน้ำหนักสูงและน้ำหนักจริงโดยไม่ตั้งข้อสมมติ ร่างระบุน้ำหนักที่จะใช้แล้ว"
  ],
  "independentApproval": false
 },
 "ple-20-03": {
  "id": "ple-20-03",
  "sourceId": "ple",
  "title": "คำนวณปริมาณยาที่เข้าสู่ระบบจากค่าชีวปริมาณออกฤทธิ์",
  "pages": "401",
  "topic": "ตีความชีวปริมาณออกฤทธิ์",
  "skill": "ตีความชีวปริมาณออกฤทธิ์",
  "sourceUnit": "บท 20 ข้อ 8 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Table: Formulas Defining Basic Pharmacokinetic Parameters-MSD Manual Professional Edition",
    "url": "https://www.msdmanuals.com/professional/multimedia/table/formulas-defining-basic-pharmacokinetic-parameters",
    "locator": "Bioavailability and elimination half-life"
   },
   {
    "title": "US FDA — Bioavailability Studies Submitted in NDAs or INDs",
    "url": "https://www.fda.gov/media/157685/download",
    "locator": "Assessing Bioavailability: rate and extent of absorption"
   }
  ],
  "key": "ple-20-03",
  "prompt": "ในการจำลองสมมติ ยาน้ำมีความแรง 20 mg/mL รับประทาน 8 mL และมี absolute bioavailability 0.75 ปริมาณตัวยาที่เข้าสู่ระบบโดยรวมภายใต้สมมตินี้คือเท่าใด",
  "options": [
   {
    "text": "160 mg",
    "rationale": "เป็นขนาดยาที่รับประทานก่อนคูณ F"
   },
   {
    "text": "120 mg",
    "rationale": "8 mL × 20 mg/mL × 0.75 = 120 mg"
   },
   {
    "text": "120 mg/L",
    "rationale": "โจทย์ถามปริมาณ ไม่ได้กำหนดความเข้มข้น ณ เวลาใด"
   },
   {
    "text": "20 mg",
    "rationale": "ค่านี้เป็นความแรงต่อหนึ่งมิลลิลิตร"
   }
  ],
  "correct": 1,
  "clinicalNote": "การทำนายความเข้มข้นในเลือด ณ เวลาหลังรับประทานต้องมีแบบจำลองและข้อมูลการดูดซึม/กำจัดเพิ่ม",
  "issues": [
   "เฉลยเก่าใช้ F × dose ÷ Vd เพื่อเรียกว่าระดับในเลือดโดยไม่ระบุเวลาและสมมติฐาน ร่างแยกปริมาณที่เข้าสู่ระบบออกจากความเข้มข้น"
  ],
  "independentApproval": false
 },
 "ple-20-04": {
  "id": "ple-20-04",
  "sourceId": "ple",
  "title": "ใช้ครึ่งชีวิตกับแบบจำลองการกำจัดอันดับหนึ่ง",
  "pages": "402",
  "topic": "คำนวณครึ่งชีวิต",
  "skill": "คำนวณครึ่งชีวิต",
  "sourceUnit": "บท 20 ข้อ 10 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Table: Formulas Defining Basic Pharmacokinetic Parameters-MSD Manual Professional Edition",
    "url": "https://www.msdmanuals.com/professional/multimedia/table/formulas-defining-basic-pharmacokinetic-parameters",
    "locator": "Bioavailability and elimination half-life"
   }
  ],
  "key": "ple-20-04",
  "prompt": "แบบจำลองเริ่มที่ 80 mg/L และมีครึ่งชีวิตคงที่ 4 ชั่วโมง หลังหยุดการให้ยาโดยไม่มีการให้ยาเพิ่ม 8 ชั่วโมง ระดับที่คาดหมายคือเท่าใด",
  "options": [
   {
    "text": "60 mg/L",
    "rationale": "ตัวเลขนี้เป็นปริมาณที่ลดลงจาก 80 mg/L หลังสองครึ่งชีวิต"
   },
   {
    "text": "10 mg/L",
    "rationale": "เป็นสามครึ่งชีวิต"
   },
   {
    "text": "20 mg/L",
    "rationale": "ผ่านสองครึ่งชีวิต จึงเหลือ 80 × (½)² = 20 mg/L"
   },
   {
    "text": "40 mg/L",
    "rationale": "ผ่านไปหนึ่งครึ่งชีวิตเท่านั้นจึงให้ค่านี้"
   }
  ],
  "correct": 2,
  "clinicalNote": "ขึ้นกับสมมติฐานการกำจัดอันดับหนึ่งและไม่มี input เพิ่ม",
  "issues": [],
  "independentApproval": false
 },
 "ple-20-05": {
  "id": "ple-20-05",
  "sourceId": "ple",
  "title": "ระดับ phenytoin สูงเกินคาดหลังปรับยา",
  "pages": "402–403",
  "topic": "ประเมินจลนศาสตร์ไม่เป็นเส้นตรง",
  "skill": "ประเมินจลนศาสตร์ไม่เป็นเส้นตรง",
  "sourceUnit": "บท 20 ข้อ 12, 17 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "US DailyMed — DILANTIN prescribing information",
    "url": "https://www.dailymed.nlm.nih.gov/dailymed/getFile.cfm?setid=ca119a89-2394-4d34-8078-cd1fa4e8e2f1&type=pdf#page=18",
    "locator": "Clinical Pharmacology — saturable hepatic metabolism"
   }
  ],
  "key": "ple-20-05",
  "prompt": "ผู้ป่วยได้รับ phenytoin และมีระดับยาเพิ่มมากกว่าสัดส่วนที่เพิ่มขนาดยา ข้อใดอธิบายเหตุผลที่ไม่ควรคาดการณ์ด้วยการคูณสัดส่วนตรงทุกครั้ง",
  "options": [
   {
    "text": "ระดับยาที่เพิ่มมากยืนยันว่าผู้ป่วยกินยาเพิ่มเอง",
    "rationale": "ต้องพิจารณาเภสัชจลนศาสตร์ ยาร่วม และเวลาตรวจด้วย"
   },
   {
    "text": "ยามีการดูดซึมเป็นศูนย์",
    "rationale": "ไม่สอดคล้องกับการตรวจพบระดับยาเพิ่มขึ้น"
   },
   {
    "text": "ความสามารถของเอนไซม์เมแทบอลิซึมอาจเข้าใกล้จุดอิ่มตัว",
    "rationale": "การเพิ่มขนาดเล็กน้อยจึงอาจทำให้ระดับยาเพิ่มขึ้นมากกว่าที่คาด"
   },
   {
    "text": "ทุกคนมีครึ่งชีวิตเท่ากันเสมอ",
    "rationale": "การอิ่มตัวของการเมแทบอลิซึมทำให้การคาดการณ์แบบเส้นตรงคลาดเคลื่อนได้"
   }
  ],
  "correct": 2,
  "clinicalNote": "ให้ประเมินอาการ ระยะที่เก็บระดับยา โปรตีนในเลือด และยาร่วมก่อนตัดสินการรักษา",
  "issues": [],
  "independentApproval": false
 },
 "ple-20-06": {
  "id": "ple-20-06",
  "sourceId": "ple",
  "title": "ติดตามผลทางคลินิกของยาต้านการแข็งตัว",
  "pages": "401",
  "topic": "เลือกตัวชี้วัดติดตาม warfarin",
  "skill": "เลือกตัวชี้วัดติดตาม warfarin",
  "sourceUnit": "บท 20 ข้อ 5 • ร่างใหม่จากประเด็นวิชาชีพ ไม่ใช่ข้อสอบเดิม",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "Warfarin: medicine used to prevent and treat blood clots - NHS",
    "url": "https://www.nhs.uk/medicines/warfarin/",
    "locator": "Blood tests while taking warfarin"
   }
  ],
  "key": "ple-20-06",
  "prompt": "คลินิกติดตามผู้ที่ใช้ warfarin อย่างต่อเนื่อง การตรวจใดใช้ติดตามผลต้านการแข็งตัวเพื่อประกอบการปรับยา",
  "options": [
   {
    "text": "INR",
    "rationale": "สะท้อนผลต่อกระบวนการแข็งตัวและใช้ร่วมกับข้อบ่งใช้และสภาพผู้ป่วย"
   },
   {
    "text": "ความเข้มข้น warfarin ในพลาสมาเป็นวิธีมาตรฐานทุกราย",
    "rationale": "ไม่ใช่ตัวชี้วัดปกติของการปรับ warfarin"
   },
   {
    "text": "จำนวนเม็ดเลือดแดงอย่างเดียว",
    "rationale": "ไม่ใช่ดัชนีการต้านการแข็งตัวของ warfarin"
   },
   {
    "text": "HbA1c",
    "rationale": "ใช้ประเมินระดับน้ำตาลระยะยาว"
   }
  ],
  "correct": 0,
  "clinicalNote": "ช่วงเป้าหมาย INR และจังหวะติดตามขึ้นกับข้อบ่งใช้ ผู้ป่วย และแนวทางของคลินิก",
  "issues": [],
  "independentApproval": false
 },
 "skills-skill-di-01": {
  "id": "skills-skill-di-01",
  "sourceId": "skills",
  "title": "ออกแบบคำค้นเรื่องยาแก้แพ้ในเด็กที่เป็นหวัด",
  "pages": "24–25",
  "topic": "สารสนเทศทางยา",
  "skill": "สร้างคำค้นจากประชากร ภาวะ และชื่อยา",
  "sourceUnit": "ตัวอย่างการสืบค้นข้อมูลหมวด 1.3 หน้าเล่ม 12–13",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "สภาเภสัชกรรม คู่มือทักษะสมรรถนะร่วม พ.ศ. 2562",
    "url": "https://www.pharmacycouncil.org/download_file.php?file=F0B1D5879866F2C2EBA77F39993D1184&h=3051&itemid=1433",
    "locator": "PDF 24–25"
   },
   {
    "title": "US National Library of Medicine — PubMed User Guide",
    "url": "https://pubmed.ncbi.nlm.nih.gov/help/",
    "locator": "Combining search terms with Boolean operators (AND, OR, NOT)"
   }
  ],
  "key": "skills-skill-di-01",
  "prompt": "ห้องยาต้องการค้นงานวิจัยเรื่อง chlorpheniramine สำหรับอาการหวัดในเด็ก คำค้น PubMed ข้อใดรวมสามแนวคิดได้ตรงประเด็นที่สุดในขั้นแรก",
  "options": [
   {
    "text": "chlorpheniramine AND influenza AND adult",
    "rationale": "เปลี่ยนทั้งโรคและกลุ่มประชากรจากคำถามเดิม"
   },
   {
    "text": "chlorpheniramine AND \"common cold\" NOT child",
    "rationale": "คำตัดออกอาจตัดงานเกี่ยวกับเด็กซึ่งเป็นประชากรเป้าหมาย"
   },
   {
    "text": "chlorpheniramine OR \"common cold\" OR child",
    "rationale": "ผลอาจตรงเพียงแนวคิดเดียว เช่น บทความเกี่ยวกับเด็กที่ไม่ได้กล่าวถึงหวัดหรือยา"
   },
   {
    "text": "chlorpheniramine AND allergic rhinitis AND child",
    "rationale": "ภาวะจมูกอักเสบจากภูมิแพ้เป็นคนละข้อบ่งใช้กับอาการหวัด"
   },
   {
    "text": "chlorpheniramine AND (\"common cold\" OR \"common colds\") AND (child OR children)",
    "rationale": "กำหนดให้ผลมีทั้งยา โรค และประชากร ขณะที่ OR รองรับคำเรียกทางเลือกภายในแต่ละกลุ่ม"
   }
  ],
  "correct": 4,
  "clinicalNote": "นี่เป็นการฝึกสืบค้น ตัวผู้เรียนยังต้องอ่านอายุผู้เข้าร่วม วิธีวัดผล และความปลอดภัยของงานวิจัยก่อนนำมาใช้ ไม่ใช้ผลการค้นเป็นคำแนะนำให้เด็กกินยา",
  "issues": [
   "เป็นตัวอย่างตั้งคำถามสารสนเทศในคู่มือ ไม่มีข้อมูลผู้ป่วยรายบุคคล"
  ],
  "independentApproval": false
 },
 "skills-skill-disp-01": {
  "id": "skills-skill-disp-01",
  "sourceId": "skills",
  "title": "ให้ผู้รับยาอธิบายเวลากิน cloxacillin",
  "pages": "98–99",
  "topic": "การจ่ายยาต้านแบคทีเรีย",
  "skill": "ให้คำปรึกษาขณะส่งมอบยา",
  "sourceUnit": "ตัวอย่างการให้คำแนะนำเมื่อจ่าย cloxacillin หมวด 5.1.2 หน้าเล่ม 86–87",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "สภาเภสัชกรรม คู่มือทักษะสมรรถนะร่วม พ.ศ. 2562",
    "url": "https://www.pharmacycouncil.org/download_file.php?file=F0B1D5879866F2C2EBA77F39993D1184&h=3051&itemid=1433",
    "locator": "PDF 98–99"
   },
   {
    "title": "สำนักงานคณะกรรมการอาหารและยา — เอกสารกำกับยาสำหรับประชาชน คลอกซาซิลลิน",
    "url": "https://ndi.fda.moph.go.th/uploads/drug_doc/f1f833884e6f9a76eb91c0365062f342.pdf",
    "locator": "ข้อ 3.1 และ 3.2 ขนาดและวิธีใช้ / หากลืมกินยา"
   },
   {
    "title": "กรมวิทยาศาสตร์การแพทย์ — Thai Pharmacopoeia: Cloxacillin Sodium Capsules",
    "url": "https://bdn-tp.dmsc.moph.go.th/ebook/qQIcBUtlpR9gC3q0GT5gMJq0qT5co3uw",
    "locator": "Cloxacillin Sodium Capsules, Dose: taken on an empty stomach"
   }
  ],
  "key": "skills-skill-disp-01",
  "prompt": "ผู้ใหญ่ได้รับ cloxacillin ชนิดแคปซูลจากคลินิก เภสัชกรตรวจใบสั่งและจัดตารางยาร่วมกับผู้รับยาแล้ว เมื่อให้ผู้รับยาเล่าว่าจะกินยาอย่างไร ข้อใดแสดงว่าเข้าใจเรื่องอาหารและการลืมยา",
  "options": [
   {
    "text": "ถ้าพลาดมื้อยาให้เลิกใช้ตลอดการรักษาโดยไม่ต้องติดต่อคลินิก",
    "rationale": "การพลาดหนึ่งมื้อมีวิธีจัดการเฉพาะและไม่ใช่เหตุให้ยุติการรักษาเอง"
   },
   {
    "text": "กินทุกครั้งพร้อมมื้อหนัก หากลืมให้เพิ่มจำนวนของมื้อถัดไป",
    "rationale": "อาหารไม่ตรงกับคำแนะนำให้ใช้ขณะท้องว่าง การเพิ่มเป็นสองเท่าเพื่อชดเชยไม่ถูกต้อง"
   },
   {
    "text": "เก็บทุกเม็ดของวันมากินพร้อมกันก่อนนอนเพื่อให้ท้องว่าง",
    "rationale": "การกินพร้อมกันทำให้ช่วงห่างและปริมาณต่อครั้งต่างจากตารางที่สั่ง"
   },
   {
    "text": "กินเวลาที่กำหนดตอนท้องว่าง ก่อนอาหารหนึ่งชั่วโมงหรือหลังอาหารสองชั่วโมง หากใกล้มื้อยาถัดไปให้ข้ามมื้อที่ลืม",
    "rationale": "ตรงกับวิธีใช้และการจัดการเมื่อลืมยาตามเอกสารสำหรับประชาชนของ อย. และให้รักษาตารางตามใบสั่ง"
   },
   {
    "text": "กินตอนท้องว่างเฉพาะวันที่มีอาการ หลังแผลดีขึ้นให้เก็บยาไว้ใช้ครั้งหน้า",
    "rationale": "เปลี่ยนการใช้ยาตามใบสั่งเป็นการใช้ตามอาการโดยไม่ทวนสอบกับผู้สั่ง"
   }
  ],
  "correct": 3,
  "clinicalNote": "ทวนเวลาใช้ยาตามใบสั่งของรายนั้น หากลืมและยังไม่ใกล้มื้อถัดไป เอกสาร อย. แนะนำให้ใช้เมื่อนึกได้ ไม่กินสองเท่า คำถามนี้วัดการใช้ยาที่ผู้สั่งประเมินแล้ว ไม่ใช้ตัดสินข้อบ่งใช้หรือระยะรักษาของแผลทุกชนิด",
  "issues": [
   "เป็นตัวอย่างการจ่ายยาที่มีใบสั่งและข้อบ่งใช้ในตำรา ไม่ใช่รายงานผู้ป่วยจริง",
   "ต้นฉบับยกช่วงก่อนอาหารครึ่งถึงหนึ่งชั่วโมง ร่างยึดข้อความในเอกสารสำหรับประชาชนของ อย. ที่ระบุหนึ่งชั่วโมง"
  ],
  "independentApproval": false
 },
 "skills-skill-adr-01": {
  "id": "skills-skill-adr-01",
  "sourceId": "skills",
  "title": "บันทึกผื่นหลังเริ่ม amoxicillin โดยแยกข้อสงสัยจากผลยืนยัน",
  "pages": "126–127",
  "topic": "อาการไม่พึงประสงค์จากยา",
  "skill": "เก็บประวัติและสื่อสารเรื่องสงสัยแพ้ยา",
  "sourceUnit": "กรณีศึกษาอาการไม่พึงประสงค์จาก amoxicillin หน้าเล่ม 114–115",
  "status": "supported",
  "verification": "supported",
  "refs": [
   {
    "title": "สภาเภสัชกรรม คู่มือทักษะสมรรถนะร่วม พ.ศ. 2562",
    "url": "https://www.pharmacycouncil.org/download_file.php?file=F0B1D5879866F2C2EBA77F39993D1184&h=3051&itemid=1433",
    "locator": "PDF 126–127"
   },
   {
    "title": "NICE CG183 — Drug allergy: diagnosis and management",
    "url": "https://www.nice.org.uk/guidance/cg183/chapter/recommendations",
    "locator": "1.1.1–1.1.3, 1.2.2–1.2.3, 1.3.1 และ 1.4.1"
   },
   {
    "title": "US Centers for Disease Control and Prevention — Clinical Features of Penicillin Allergy",
    "url": "https://www.cdc.gov/antibiotic-use/hcp/clinical-signs/",
    "locator": "Clinical assessment, risk stratification and direct oral challenge"
   }
  ],
  "key": "skills-skill-adr-01",
  "prompt": "ผู้ใหญ่มีผื่นแดงนูนกระจายหลังเริ่ม amoxicillin และ paracetamol เพื่อรักษาอาการเจ็บคอ ทีมรักษาประเมินผู้ป่วยแล้วและหยุดยาที่สงสัย ขณะจัดทำบันทึกยังไม่มีผลทดสอบยืนยัน รายการใดส่งต่อข้อมูลให้ทีมดูแลครั้งถัดไปได้เหมาะสมที่สุด",
  "options": [
   {
    "text": "ให้ผู้ป่วยลองกินยาที่เหลือเองที่บ้านแล้วจึงค่อยบันทึกผล",
    "rationale": "การพิจารณาทดสอบยาต้องอาศัยการคัดกรองความเสี่ยงและการกำกับโดยบุคลากรที่เหมาะสม"
   },
   {
    "text": "บันทึกชื่อยาที่สงสัย ยาที่ใช้ร่วม ลักษณะและความรุนแรงของผื่น ลำดับเวลาและผลหลังหยุดยา พร้อมระบุว่ายังสงสัยและแจ้งสิ่งที่ควรหลีกเลี่ยงระหว่างรอประเมิน",
    "rationale": "บันทึกแบบมีโครงสร้างช่วยประเมินสาเหตุ เลือกยาอย่างปลอดภัย และป้องกันการติดป้ายว่าแพ้ที่ยังไม่มีหลักฐานยืนยัน"
   },
   {
    "text": "ระบุว่าแพ้ยาปฏิชีวนะทุกชนิดถาวร โดยไม่ต้องบอกลักษณะผื่น",
    "rationale": "ให้ข้อสรุปกว้างกว่าประวัติและทำให้ขาดข้อมูลจำเป็นในการประเมินความเสี่ยง"
   },
   {
    "text": "เก็บเพียงคำว่าแพ้ยาในสมุดส่วนตัวของผู้ป่วย",
    "rationale": "ขาดชื่อยา ลักษณะอาการ เวลา และการเข้าถึงข้อมูลของทีมรักษา"
   },
   {
    "text": "ลบประวัติทันทีเพราะผู้ป่วยไม่มีอาการในวันที่บันทึก",
    "rationale": "อาการที่หายไม่ได้ลบความสำคัญของเหตุการณ์ที่เคยเกิดขึ้น"
   }
  ],
  "correct": 1,
  "clinicalNote": "ร่างนี้วัดการบันทึกประวัติหลังผู้ป่วยได้รับการประเมินแล้ว ผื่นและการดีขึ้นหลังหยุดยาเป็นข้อมูลประกอบ ต้องพิจารณายาที่ใช้ร่วมและตัวโรค การประเมินความสัมพันธ์กับยาไม่เท่ากับการยืนยันการแพ้ทางภูมิคุ้มกัน",
  "issues": [
   "ต้นฉบับระบุผล WHO ว่า probable และยกการเปลี่ยนยาของผู้ป่วยรายนั้น ร่างนี้ไม่ใช้ผลดังกล่าวเป็นการยืนยันภูมิแพ้หรือใช้กำหนดยาปฏิชีวนะทดแทน"
  ],
  "independentApproval": false
 }
};
