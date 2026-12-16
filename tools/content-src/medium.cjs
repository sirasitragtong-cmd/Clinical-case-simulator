'use strict';
// Medium tier (tier 2) practice sets. Source-grounded; awaiting qualified clinical review.
const role = 'คุณเป็นนักศึกษาเภสัชศาสตร์ที่ฝึกปฏิบัติงานในคลินิกผู้ป่วยนอกของโรงพยาบาล มีหน้าที่ทบทวนรายการยา ค้นหาปัญหาจากการใช้ยา เสนอแผนการรักษา และให้คำปรึกษาผู้ป่วยภายใต้การกำกับดูแลของเภสัชกรและแพทย์';

module.exports = [
{
 id: 'GOUT-001', order: 31, tier: 2, level: 'Medium', minutes: 8, icon: 'bandage',
 topic: 'Gout', title: 'Recurrent Gout: Flare Treatment, HLA-B*58:01 and Urate-lowering Therapy',
 summary: 'โรคเกาต์ · รักษาอาการกำเริบ ตรวจยีนก่อนใช้ยา และลดกรดยูริก',
 skillTags: ['Acute Flare Management', 'Pharmacogenomics', 'Treat-to-Target', 'Medication Review'],
 refs: [
  'FitzGerald JD, Dalbeth N, Mikuls T, et al. 2020 American College of Rheumatology Guideline for the Management of Gout. Arthritis Care Res. 2020;72(6):744-760.',
  'Hershfield MS, Callaghan JT, Tassaneeyakul W, et al. Clinical Pharmacogenetics Implementation Consortium guidelines for human leukocyte antigen-B genotype and allopurinol dosing. Clin Pharmacol Ther. 2013;93(2):153-158.'
 ],
 playerRole: role,
 profile: 'ผู้ป่วยชายไทยอายุ 52 ปี มีอาการปวด บวม แดง ร้อน ที่ข้อโคนนิ้วหัวแม่เท้าขวาอย่างเฉียบพลันตั้งแต่เมื่อคืน ปีนี้มีอาการแบบเดียวกันมาแล้ว 3 ครั้ง ยังไม่เคยได้รับยาลดกรดยูริก มีโรคความดันโลหิตสูงที่รักษาด้วย Hydrochlorothiazide ไม่มีประวัติแผลในกระเพาะอาหาร ไม่มีโรคหัวใจและหลอดเลือด',
 table: [['Age','52 years'],['Sex','Male'],['Body Weight','80 kg'],['Setting','Outpatient medicine clinic'],['Affected Joint','Right first metatarsophalangeal joint, onset 12 hours ago'],['Flares in Past 12 Months','3 previous flares'],['Serum Urate','9.2 mg/dL'],['Serum Creatinine','1.2 mg/dL'],['eGFR','68 mL/min/1.73 m²'],['Tophi','None on examination'],['Current Medication','Hydrochlorothiazide 25 mg once daily'],['Cardiovascular Disease','None'],['Drug Allergy','No known drug allergy']],
 objectives: ['เลือกยารักษา Gout flare ที่เหมาะสมและปลอดภัย','ระบุข้อบ่งใช้ของ Urate-lowering therapy (ULT)','ใช้ผล HLA-B*58:01 ในการเลือกยาลดกรดยูริก','วางแผน Treat-to-target และยาป้องกันการกำเริบ','ทบทวนยาที่เพิ่มกรดยูริก'],
 questions: [
  { domain: 'Therapeutic Decision', newInfo: '',
    stem: 'การรักษาอาการกำเริบครั้งนี้ข้อใดเหมาะสมที่สุด',
    explanation: 'ACR 2020 แนะนำ Colchicine, NSAIDs หรือ Glucocorticoid เป็นทางเลือกแรกของ Gout flare โดยถ้าใช้ Colchicine ให้ใช้ขนาดต่ำ (1.2 mg แล้วตามด้วย 0.6 mg ในอีก 1 ชั่วโมง) เพราะได้ผลใกล้เคียงขนาดสูงแต่ผลข้างเคียงน้อยกว่า การให้ Colchicine ทุกชั่วโมงจนท้องเสียเป็นสูตรเก่าที่เสี่ยงพิษ Aspirin ขนาดต่ำเพิ่มกรดยูริก',
    refs: [0],
    options: [
     ['Colchicine 0.6 mg ทุก 1 ชั่วโมงจนกว่าจะหายปวดหรือเริ่มท้องเสีย', 'เป็นสูตรขนาดสูงแบบเก่า เสี่ยงพิษจาก Colchicine', '!'],
     ['Colchicine 1.2 mg ทันที และ 0.6 mg อีก 1 ชั่วโมงต่อมา', 'ถูกต้อง เป็นสูตรขนาดต่ำที่ ACR 2020 แนะนำ', '*'],
     ['Aspirin ขนาดต่ำ 81 mg วันละครั้งเพื่อลดการอักเสบที่ข้อ', 'Aspirin ขนาดต่ำลดการขับกรดยูริกและไม่ใช่ยารักษาอาการกำเริบ', ''],
     ['ไม่ต้องใช้ยาเพราะอาการจะหายเองภายใน 1–2 สัปดาห์', 'ควรรักษาเร็วเพื่อลดปวดและระยะเวลาการอักเสบ', '']
    ] },
  { domain: 'Problem Identification and Risk Assessment', newInfo: '',
    stem: 'ข้อใดอธิบายข้อบ่งใช้ของ ULT ในผู้ป่วยรายนี้ได้ถูกต้อง',
    explanation: 'ACR 2020 แนะนำอย่างหนักแน่นให้เริ่ม ULT ในผู้ที่มี Gout flare ตั้งแต่ 2 ครั้งต่อปี มี Tophi หรือมีภาพถ่ายรังสีที่แสดงความเสียหายของข้อจากเกาต์ ผู้ป่วยมีอาการกำเริบ 4 ครั้งในปีนี้รวมครั้งปัจจุบัน และระดับ Urate 9.2 mg/dL สูงกว่าเป้าหมาย',
    refs: [0],
    options: [
     ['ยังไม่ควรเริ่มจนกว่าจะพบ Tophi อย่างน้อย 3 ตำแหน่ง', 'ไม่จำเป็นต้องรอให้เกิด Tophi', ''],
     ['ไม่จำเป็นต้องเริ่ม เพราะ Urate 9.2 mg/dL ยังอยู่ในเกณฑ์ปกติ', 'ระดับนี้สูงกว่าเป้าหมายการรักษา 6 mg/dL', ''],
     ['ควรเริ่ม ULT เพราะมีอาการกำเริบตั้งแต่ 2 ครั้งต่อปี', 'ถูกต้อง เป็นข้อบ่งใช้ที่ ACR 2020 แนะนำอย่างหนักแน่น', '*'],
     ['เริ่มได้เฉพาะเมื่อ eGFR ลดลงต่ำกว่า 30 mL/min/1.73 m²', 'การทำงานของไตไม่ใช่เงื่อนไขในการเริ่ม ULT', '']
    ] },
  { domain: 'Special Population', newInfo: 'ผลตรวจทางพันธุกรรมพบ HLA-B*58:01 positive',
    stem: 'การเลือกยาลดกรดยูริกข้อใดเหมาะสมที่สุด',
    explanation: 'HLA-B*58:01 เพิ่มความเสี่ยง Severe cutaneous adverse reactions เช่น SJS/TEN และ DRESS จาก Allopurinol อย่างมาก ACR 2020 แนะนำตรวจในผู้ที่มีเชื้อสายเอเชียตะวันออกเฉียงใต้ เช่น ไทย และเชื้อสายแอฟริกันอเมริกัน และ CPIC แนะนำไม่ใช้ Allopurinol เมื่อผลเป็นบวก ความเสี่ยงไม่ได้หายไปเมื่อลดขนาดยาหรือให้ยาแก้แพ้ ควรเลือกยาอื่น เช่น Febuxostat',
    refs: [0, 1],
    options: [
     ['หลีกเลี่ยง Allopurinol และพิจารณา Febuxostat แทน', 'ถูกต้อง ลดความเสี่ยงการแพ้ยารุนแรง', '*'],
     ['เริ่ม Allopurinol 50 mg เพราะความเสี่ยงขึ้นกับขนาดยา', 'ผลบวกยังเสี่ยง SJS/TEN แม้ใช้ขนาดต่ำ', '!'],
     ['ใช้ Allopurinol ร่วมกับยาแก้แพ้เพื่อป้องกันผื่นแพ้ยา', 'ยาแก้แพ้ไม่ป้องกัน SJS/TEN หรือ DRESS', '!'],
     ['ผลนี้หมายถึงแพ้ Colchicine จึงต้องหยุด Colchicine', 'HLA-B*58:01 สัมพันธ์กับ Allopurinol ไม่ใช่ Colchicine', '']
    ] },
  { domain: 'Monitoring and Patient Safety', newInfo: 'แพทย์เริ่ม Febuxostat 40 mg วันละครั้งหลังอาการปวดเริ่มดีขึ้น',
    stem: 'แผนการติดตามและป้องกันการกำเริบข้อใดถูกต้อง',
    explanation: 'ACR 2020 แนะนำให้ยาต้านการอักเสบป้องกันการกำเริบ เช่น Colchicine ขนาดต่ำ นาน 3–6 เดือนเมื่อเริ่ม ULT ตั้งเป้า Serum urate ต่ำกว่า 6 mg/dL และปรับขนาดยาตามผล หากเกิดอาการกำเริบระหว่างปรับยาไม่ควรหยุด ULT',
    refs: [0],
    options: [
     ['ไม่ต้องให้ยาป้องกันการกำเริบระหว่างปรับยา และตั้งเป้า Urate ต่ำกว่า 8 mg/dL', 'เป้าหมายสูงเกินไปและเสี่ยงกำเริบช่วงเริ่มยา', ''],
     ['หยุดยาลดกรดยูริกทันทีถ้ามีอาการกำเริบระหว่างปรับยา', 'ควรใช้ ULT ต่อและรักษาอาการกำเริบควบคู่ไป', ''],
     ['ตั้งเป้า Urate ต่ำกว่า 2 mg/dL เพื่อให้ผลึกละลายเร็วที่สุด', 'ต่ำเกินเป้าหมายมาตรฐานโดยไม่จำเป็น', ''],
     ['ให้ Colchicine ขนาดต่ำร่วม 3–6 เดือน และตั้งเป้า Urate ต่ำกว่า 6 mg/dL', 'ถูกต้อง ตามหลัก Treat-to-target', '*']
    ] },
  { domain: 'Medication Reconciliation', newInfo: 'ความดันโลหิตวันนี้ 136/84 mmHg',
    stem: 'ข้อเสนอเรื่องยาลดความดันข้อใดเหมาะสมที่สุด',
    explanation: 'Thiazide diuretic เพิ่มระดับกรดยูริก ACR 2020 แนะนำให้พิจารณาเปลี่ยน Hydrochlorothiazide เป็นยาลดความดันอื่นเมื่อทำได้ และ Losartan มีฤทธิ์เพิ่มการขับกรดยูริกทางไต จึงเป็นทางเลือกที่เหมาะ Loop diuretic ก็เพิ่มกรดยูริก และไม่ควรหยุดยาลดความดันทั้งหมด',
    refs: [0],
    options: [
     ['เพิ่ม Hydrochlorothiazide เป็น 50 mg เพื่อขับกรดยูริกออกทางปัสสาวะ', 'Thiazide ลดการขับกรดยูริก ทำให้ระดับสูงขึ้น', ''],
     ['เสนอแพทย์พิจารณาเปลี่ยน Hydrochlorothiazide เป็น Losartan', 'ถูกต้อง Losartan ช่วยเพิ่มการขับกรดยูริก', '*'],
     ['หยุดยาลดความดันทั้งหมดจนกว่าระดับกรดยูริกจะลดลง', 'เสี่ยงความดันโลหิตสูงที่ไม่ได้รับการควบคุม', '!'],
     ['เปลี่ยนเป็น Furosemide เพราะไม่มีผลต่อระดับกรดยูริก', 'Loop diuretic ก็เพิ่มระดับกรดยูริก', '']
    ] }
 ],
 flashcards: [
  ['สูตร Colchicine ขนาดต่ำสำหรับ Gout flare', '1.2 mg ทันที แล้ว 0.6 mg อีก 1 ชั่วโมงต่อมา'],
  ['ควรตรวจ HLA-B*58:01 ก่อนใช้ยาใด', 'Allopurinol โดยเฉพาะผู้มีเชื้อสายเอเชียตะวันออกเฉียงใต้ เช่น ไทย'],
  ['เป้าหมาย Serum urate ในการรักษาเกาต์', 'ต่ำกว่า 6 mg/dL']
 ]
},
{
 id: 'PREG-001', order: 32, tier: 2, level: 'Medium', minutes: 8, icon: 'baby',
 topic: 'Pregnancy', title: 'Chronic Hypertension in Early Pregnancy: Medication Safety Review',
 summary: 'การใช้ยาในหญิงตั้งครรภ์ · ความดันโลหิตสูงเรื้อรังและยาเสริม',
 skillTags: ['Special Population', 'Teratogenic Risk', 'Preeclampsia Prevention', 'Analgesic Selection'],
 refs: [
  'American College of Obstetricians and Gynecologists. ACOG Practice Bulletin No. 203: Chronic Hypertension in Pregnancy. Obstet Gynecol. 2019;133(1):e26-e50.',
  'US Preventive Services Task Force. Folic Acid Supplementation to Prevent Neural Tube Defects: US Preventive Services Task Force Reaffirmation Recommendation Statement. JAMA. 2023;330(5):454-459.',
  'US Preventive Services Task Force. Aspirin Use to Prevent Preeclampsia and Related Morbidity and Mortality: US Preventive Services Task Force Recommendation Statement. JAMA. 2021;326(12):1186-1191.',
  'U.S. Food and Drug Administration. FDA recommends avoiding use of NSAIDs in pregnancy at 20 weeks or later because they can result in low amniotic fluid. Drug Safety Communication; October 15, 2020.',
  'World Health Organization. WHO Recommendations on Antenatal Care for a Positive Pregnancy Experience. Geneva: WHO; 2016.'
 ],
 playerRole: role,
 profile: 'ผู้ป่วยหญิงไทยอายุ 32 ปี ตั้งครรภ์ครั้งแรก อายุครรภ์ 8 สัปดาห์ เพิ่งทราบว่าตั้งครรภ์เมื่อสัปดาห์ก่อน มาฝากครรภ์ครั้งแรก มีโรคความดันโลหิตสูงเรื้อรังมา 3 ปีและรับประทาน Enalapril ต่อเนื่อง ยังไม่ได้รับประทานวิตามินเสริม และมักซื้อ Ibuprofen มารับประทานเองเมื่อปวดศีรษะ',
 table: [['Age','32 years'],['Sex','Female'],['Pregnancy','G1P0, gestational age 8 weeks'],['Body Weight','60 kg'],['Setting','Antenatal clinic pharmacy'],['Blood Pressure','138/88 mmHg'],['Past Medical History','Chronic hypertension for 3 years'],['Current Medication','Enalapril 10 mg once daily; Ibuprofen 400 mg as needed for headache'],['Serum Creatinine','0.7 mg/dL'],['Urine Protein','Negative'],['Supplements','None'],['Drug Allergy','No known drug allergy']],
 objectives: ['ระบุยาที่มีความเสี่ยงต่อทารกในครรภ์','เลือกยาลดความดันที่เหมาะสมในหญิงตั้งครรภ์','แนะนำ Folic acid ในขนาดที่เหมาะสม','เลือกยาแก้ปวดที่ปลอดภัยกว่าระหว่างตั้งครรภ์','อธิบายบทบาทของ Low-dose aspirin ในการป้องกัน Preeclampsia'],
 questions: [
  { domain: 'Problem Identification and Risk Assessment', newInfo: '',
    stem: 'ปัญหาจากการใช้ยาข้อใดสำคัญและเร่งด่วนที่สุด',
    explanation: 'ACE inhibitor และ ARB มีพิษต่อทารกในครรภ์ โดยเฉพาะไตทารกและน้ำคร่ำน้อยในไตรมาสที่ 2–3 ACOG แนะนำให้หยุดและเปลี่ยนเป็นยาที่เหมาะสมเมื่อทราบว่าตั้งครรภ์ ความดัน 138/88 mmHg ไม่ใช่ภาวะฉุกเฉิน และไม่ควรหยุดยาลดความดันโดยไม่มีแผนทดแทน',
    refs: [0],
    options: [
     ['ความดัน 138/88 mmHg สูงมากจนต้องส่งห้องฉุกเฉินทันที', 'ระดับนี้ไม่ใช่ภาวะความดันสูงรุนแรง', ''],
     ['Enalapril เป็น ACE inhibitor ที่ควรเปลี่ยนเมื่อตั้งครรภ์', 'ถูกต้อง เป็นยาที่มีพิษต่อทารกในครรภ์', '*'],
     ['ควรหยุดยาลดความดันทั้งหมดเพราะความดันจะลดลงเองระหว่างตั้งครรภ์', 'การหยุดโดยไม่มีแผนทดแทนเสี่ยงความดันสูงรุนแรง', '!'],
     ['ควรเพิ่ม Enalapril เป็น 20 mg เพื่อให้ความดันต่ำกว่า 120/80', 'ยังเป็นยาที่ต้องหลีกเลี่ยงในการตั้งครรภ์', '!']
    ] },
  { domain: 'Therapeutic Decision', newInfo: '',
    stem: 'ยาลดความดันข้อใดเหมาะสมที่สุดที่จะใช้แทน Enalapril',
    explanation: 'ACOG Practice Bulletin No. 203 แนะนำ Labetalol และ Nifedipine ชนิดออกฤทธิ์นานเป็นยาที่ใช้บ่อยในหญิงตั้งครรภ์ และ Methyldopa เป็นทางเลือก ยาที่ยับยั้ง Renin-angiotensin system ทุกกลุ่ม ได้แก่ ACE inhibitor, ARB และ Direct renin inhibitor ควรหลีกเลี่ยง',
    refs: [0],
    options: [
     ['Losartan เพราะเป็นกลุ่ม ARB ที่ทำให้ไอน้อยกว่า', 'ARB มีพิษต่อทารกในครรภ์เช่นเดียวกับ ACE inhibitor', '!'],
     ['Aliskiren เพราะออกฤทธิ์ต่างจาก ACE inhibitor', 'ยับยั้ง Renin-angiotensin system เช่นกัน ควรหลีกเลี่ยง', '!'],
     ['Labetalol หรือ Nifedipine ชนิดออกฤทธิ์นาน', 'ถูกต้อง เป็นยาที่ ACOG แนะนำ', '*'],
     ['Spironolactone เป็นยาหลักเพื่อช่วยขับน้ำ', 'มีฤทธิ์ต้านแอนโดรเจนและไม่ใช่ยาหลักในการตั้งครรภ์', '']
    ] },
  { domain: 'Counseling', newInfo: 'ผู้ป่วยไม่มีประวัติบุตรเป็น Neural tube defect และไม่ได้ใช้ยากันชัก',
    stem: 'คำแนะนำเรื่อง Folic acid ข้อใดถูกต้อง',
    explanation: 'USPSTF 2023 แนะนำ Folic acid 0.4–0.8 mg ต่อวันสำหรับผู้ที่วางแผนหรือสามารถตั้งครรภ์ได้ และ WHO แนะนำให้เสริม Folic acid ต่อเนื่องระหว่างตั้งครรภ์ ขนาดสูงมากไม่จำเป็นในผู้ที่ไม่มีความเสี่ยงสูง ส่วน Vitamin A ขนาดสูงมีความเสี่ยงต่อความพิการแต่กำเนิด',
    refs: [1, 4],
    options: [
     ['Vitamin A ขนาดสูง 25,000 IU ทุกวันเพื่อบำรุงครรภ์', 'Vitamin A ขนาดสูงเสี่ยงต่อความพิการแต่กำเนิด', '!'],
     ['Folic acid 0.4–0.8 mg วันละครั้ง', 'ถูกต้อง ตามคำแนะนำของ USPSTF', '*'],
     ['ไม่ต้องเสริม Folic acid เพราะเลยช่วงปฏิสนธิมาแล้ว', 'ยังแนะนำให้เสริมต่อเนื่องระหว่างตั้งครรภ์', ''],
     ['Folic acid 5 mg วันละ 3 ครั้งเพื่อให้ได้ผลเร็ว', 'ขนาดสูงเกินจำเป็นสำหรับผู้ที่ไม่มีความเสี่ยงสูง', '']
    ] },
  { domain: 'Therapeutic Decision', newInfo: 'ผู้ป่วยถามว่าถ้าปวดศีรษะจะใช้ยาอะไรได้บ้าง ตรวจแล้วไม่มีอาการของความดันโลหิตสูงรุนแรง',
    stem: 'คำแนะนำเรื่องยาแก้ปวดข้อใดเหมาะสมที่สุด',
    explanation: 'Paracetamol ในขนาดต่ำสุดที่ได้ผลระยะสั้นเป็นยาแก้ปวดที่ใช้บ่อยที่สุดในการตั้งครรภ์ FDA ปี 2020 แนะนำหลีกเลี่ยง NSAIDs ตั้งแต่อายุครรภ์ 20 สัปดาห์เพราะเสี่ยงน้ำคร่ำน้อย และ NSAIDs ช่วงไตรมาสที่ 3 เสี่ยง Ductus arteriosus ปิดก่อนกำหนด Ergotamine กระตุ้นการบีบตัวของมดลูกจึงห้ามใช้',
    refs: [3],
    options: [
     ['ใช้ Ibuprofen ต่อได้ตลอดการตั้งครรภ์เพราะเป็นยาที่ซื้อได้เอง', 'NSAIDs ควรหลีกเลี่ยงตั้งแต่อายุครรภ์ 20 สัปดาห์', '!'],
     ['ใช้ Paracetamol ขนาดต่ำสุดที่ได้ผลในระยะสั้น', 'ถูกต้อง เป็นยาแก้ปวดที่เหมาะสมกว่า', '*'],
     ['ใช้ยาแก้ปวดศีรษะไมเกรนที่มี Ergotamine เป็นส่วนผสม', 'Ergotamine ทำให้มดลูกบีบตัว ห้ามใช้ในหญิงตั้งครรภ์', '!'],
     ['ใช้ Aspirin 600 mg ทุก 4 ชั่วโมงแทน Ibuprofen', 'Aspirin ขนาดแก้ปวดเป็น NSAID ที่ควรหลีกเลี่ยงเช่นกัน', '']
    ] },
  { domain: 'Special Population', newInfo: 'ผู้ป่วยมีความดันโลหิตสูงเรื้อรัง ซึ่งเป็นปัจจัยเสี่ยงสูงของ Preeclampsia',
    stem: 'ข้อใดถูกต้องเกี่ยวกับการป้องกัน Preeclampsia ในผู้ป่วยรายนี้',
    explanation: 'USPSTF 2021 และ ACOG แนะนำ Low-dose aspirin 81 mg ต่อวันในผู้ที่มีความเสี่ยงสูงต่อ Preeclampsia เช่น ความดันโลหิตสูงเรื้อรัง โดยเริ่มที่อายุครรภ์ 12–28 สัปดาห์ (ดีที่สุดก่อน 16 สัปดาห์) และใช้ต่อจนคลอด Aspirin ขนาดสูงไม่ใช่การป้องกันที่แนะนำ',
    refs: [2, 0],
    options: [
     ['Aspirin 325 mg วันละ 3 ครั้งเพื่อป้องกันครรภ์เป็นพิษ', 'ขนาดสูงเกินและไม่ใช่ขนาดที่ใช้ป้องกัน', '!'],
     ['ไม่ควรใช้ Aspirin ในหญิงตั้งครรภ์ที่มีความดันโลหิตสูงเรื้อรัง เพราะเสี่ยงเลือดออก', 'Low-dose aspirin มีประโยชน์ในผู้ที่เสี่ยงสูง', ''],
     ['เริ่ม Aspirin หลังคลอดเพื่อป้องกันภาวะครรภ์เป็นพิษ', 'การป้องกันต้องเริ่มระหว่างตั้งครรภ์', ''],
     ['เริ่ม Aspirin 81 mg วันละครั้งช่วงอายุครรภ์ 12–28 สัปดาห์', 'ถูกต้อง ตามคำแนะนำของ USPSTF', '*']
    ] }
 ],
 flashcards: [
  ['ยาลดความดันที่ควรหลีกเลี่ยงในการตั้งครรภ์', 'ACE inhibitor, ARB และ Direct renin inhibitor'],
  ['ยาลดความดันที่ใช้บ่อยในหญิงตั้งครรภ์', 'Labetalol, Nifedipine ชนิดออกฤทธิ์นาน และ Methyldopa'],
  ['Low-dose aspirin ป้องกัน Preeclampsia', '81 mg ต่อวัน เริ่มอายุครรภ์ 12–28 สัปดาห์ในผู้ที่เสี่ยงสูง']
 ]
},
{
 id: 'HP-001', order: 33, tier: 2, level: 'Medium', minutes: 7, icon: 'capsule',
 topic: 'Helicobacter pylori', title: 'Helicobacter pylori Eradication with Bismuth Quadruple Therapy',
 summary: 'การกำจัดเชื้อ H. pylori · สูตรยา การให้คำปรึกษา และการตรวจซ้ำ',
 skillTags: ['Eradication Regimen', 'Chelation Interaction', 'Adherence', 'Test of Cure'],
 refs: [
  'Chey WD, Howden CW, Moss SF, et al. ACG Clinical Guideline: Treatment of Helicobacter pylori Infection. Am J Gastroenterol. 2024;119(9):1730-1753.',
  'Malfertheiner P, Megraud F, Rokkas T, et al. Management of Helicobacter pylori infection: the Maastricht VI/Florence consensus report. Gut. 2022;71(9):1724-1762.',
  'MedlinePlus. Metronidazole. What side effects can this medication cause?',
  'MedlinePlus. Tetracycline. How should this medicine be used?'
 ],
 playerRole: role,
 profile: 'ผู้ป่วยหญิงไทยอายุ 40 ปี มีอาการปวดแสบท้องช่วงท้องว่างมา 2 เดือน ส่องกล้องพบ Duodenal ulcer และตรวจพบ Helicobacter pylori ยังไม่เคยได้รับการรักษาเชื้อนี้มาก่อน เคยได้รับ Clarithromycin รักษาไซนัสอักเสบเมื่อปีที่แล้ว รับประทาน Calcium carbonate และ Ferrous sulfate ทุกเช้า ไม่แพ้ Penicillin',
 table: [['Age','40 years'],['Sex','Female'],['Body Weight','58 kg'],['Setting','Gastroenterology clinic pharmacy'],['Endoscopy','Duodenal ulcer, no active bleeding'],['H. pylori','Positive on biopsy urease test'],['Previous H. pylori Treatment','None'],['Previous Macrolide Use','Clarithromycin 1 year ago'],['Pregnancy','Not pregnant'],['Current Medication','Calcium carbonate 1,250 mg every morning; Ferrous sulfate 200 mg every morning'],['Alcohol','Social drinker on weekends'],['Drug Allergy','No known drug allergy']],
 objectives: ['เลือกสูตรกำจัด H. pylori ตาม ACG 2024','จัดการปฏิกิริยาระหว่าง Tetracycline กับแคลเซียมและธาตุเหล็ก','ให้คำปรึกษาเรื่องผลข้างเคียงและการรับประทานยาให้ครบ','วางแผนตรวจยืนยันการกำจัดเชื้อ'],
 questions: [
  { domain: 'Therapeutic Decision', newInfo: '',
    stem: 'สูตรยาข้อใดเหมาะสมที่สุดสำหรับการรักษาครั้งแรกของผู้ป่วยรายนี้',
    explanation: 'ACG 2024 แนะนำ Bismuth quadruple therapy นาน 14 วันเป็นสูตรที่ต้องการสำหรับผู้ที่ไม่เคยรักษา ไม่แนะนำ Clarithromycin-based triple therapy เมื่อไม่ทราบผลความไวของเชื้อ โดยเฉพาะผู้ที่เคยได้รับ Macrolide มาก่อน การใช้ PPI หรือ Amoxicillin เดี่ยวไม่สามารถกำจัดเชื้อได้',
    refs: [0, 1],
    options: [
     ['Bismuth quadruple therapy 14 วัน (PPI, Bismuth, Tetracycline, Metronidazole)', 'ถูกต้อง เป็นสูตรที่ ACG 2024 แนะนำ', '*'],
     ['Clarithromycin triple therapy 7 วัน แม้ไม่ทราบผลความไวของเชื้อและเคยใช้ยานี้มาก่อน', 'เชื้อมีโอกาสดื้อ Clarithromycin สูง โดยเฉพาะผู้ที่เคยได้รับยา', ''],
     ['Amoxicillin อย่างเดียววันละ 3 ครั้ง 5 วัน', 'ยาเดี่ยวกำจัดเชื้อไม่ได้', ''],
     ['PPI อย่างเดียว 8 สัปดาห์โดยไม่ใช้ยาปฏิชีวนะ', 'รักษาแผลได้แต่ไม่กำจัดเชื้อ แผลจึงกลับเป็นซ้ำ', '']
    ] },
  { domain: 'Drug Interaction', newInfo: 'แพทย์สั่ง Omeprazole 20 mg วันละ 2 ครั้ง, Bismuth subcitrate วันละ 4 ครั้ง, Tetracycline 500 mg วันละ 4 ครั้ง และ Metronidazole 500 mg วันละ 3 ครั้ง นาน 14 วัน',
    stem: 'ควรจัดการ Calcium carbonate และ Ferrous sulfate ที่ผู้ป่วยรับประทานอยู่อย่างไร',
    explanation: 'Tetracycline จับกับไอออนประจุบวก เช่น Calcium, Iron, Magnesium และ Aluminium เกิด Chelation ทำให้ดูดซึมลดลงมาก จึงควรรับประทานแยกเวลา หรือพิจารณาหยุดแคลเซียมและธาตุเหล็กชั่วคราวตลอด 14 วันตามดุลยพินิจของแพทย์ การรับประทานพร้อมนมทำให้ยาดูดซึมได้น้อยลงเช่นกัน',
    refs: [0],
    options: [
     ['รับประทานแคลเซียมและธาตุเหล็กพร้อม Tetracycline เพื่อไม่ให้ลืม', 'เกิด Chelation ทำให้ Tetracycline ดูดซึมลดลงมาก', ''],
     ['เพิ่มขนาด Tetracycline เป็นเท่าตัวเพื่อชดเชยการดูดซึมที่ลดลงจากแคลเซียม', 'ไม่ใช่วิธีที่เหมาะสมและเพิ่มผลข้างเคียง', ''],
     ['แยกเวลารับประทานให้ห่างจาก Tetracycline หรือหยุดชั่วคราวระหว่างรักษา', 'ถูกต้อง ลดปฏิกิริยา Chelation', '*'],
     ['รับประทาน Tetracycline พร้อมนมเพื่อลดการระคายเคืองกระเพาะอาหาร', 'แคลเซียมในนมลดการดูดซึม Tetracycline', '']
    ] },
  { domain: 'Counseling', newInfo: '',
    stem: 'คำแนะนำข้อใดถูกต้องสำหรับผู้ป่วยที่ได้รับ Bismuth quadruple therapy',
    explanation: 'Bismuth ทำให้อุจจาระและลิ้นมีสีดำได้ ซึ่งไม่อันตรายและต้องแยกจากถ่ายดำเหนียวจากเลือดออก เอกสารกำกับยา Metronidazole แนะนำให้หลีกเลี่ยงแอลกอฮอล์ระหว่างใช้ยาและอย่างน้อย 3 วันหลังหยุดยา และควรรับประทานยาจนครบ 14 วันแม้อาการปวดหายแล้ว',
    refs: [0],
    options: [
     ['ดื่มแอลกอฮอล์ได้ตามปกติระหว่างใช้ Metronidazole', 'ควรหลีกเลี่ยงแอลกอฮอล์ระหว่างใช้ยาและหลังหยุดยา 3 วัน', ''],
     ['อุจจาระและลิ้นอาจมีสีดำจาก Bismuth ซึ่งไม่อันตราย', 'ถูกต้อง ช่วยลดความกังวลและการหยุดยาเอง', '*'],
     ['หยุดยาทั้งหมดได้เมื่ออาการปวดท้องหายไปแล้วในวันที่ 3', 'การหยุดก่อนกำหนดลดอัตราการกำจัดเชื้อ', ''],
     ['ถ้าลืมยาให้รับประทานมื้อถัดไปเป็น 2 เท่า', 'ไม่ควรเพิ่มขนาดยาเป็น 2 เท่า', '']
    ] },
  { domain: 'Monitoring and Patient Safety', newInfo: 'วันที่ 5 ผู้ป่วยรู้สึกรสขมคล้ายโลหะในปากและคลื่นไส้เล็กน้อย ยังรับประทานอาหารได้',
    stem: 'คำแนะนำข้อใดเหมาะสมที่สุด',
    explanation: 'Metronidazole อาจทำให้คลื่นไส้และมีรสโลหะในปากได้ ในเคสนี้อาการเล็กน้อยและยังกินอาหารได้ จึงควรทบทวนวิธีใช้ยาแต่ละตัวกับเภสัชกรและใช้ให้ครบตามแผน ยาในสูตรนี้มีเวลารับประทานต่างกัน เช่น Tetracycline ชนิดแยกเม็ดต้องรับประทานขณะท้องว่าง หากอาการรุนแรงขึ้นหรือไม่ดีขึ้นควรติดต่อทีมรักษา',
    refs: [2, 3, 0, 1],
    options: [
     ['หยุด Metronidazole แล้วใช้ยาที่เหลืออีก 3 ชนิดต่อ', 'การตัดยาบางตัวลดประสิทธิภาพของสูตร', ''],
     ['ลดขนาดยาทุกชนิดลงครึ่งหนึ่งจนกว่าอาการจะหาย', 'ขนาดยาไม่พอและเสี่ยงเชื้อดื้อยา', ''],
     ['ใช้ยาตามวิธีของแต่ละตัวให้ครบ 14 วัน', 'ถูกต้อง ควรตรวจวิธีใช้และเวลารับประทานของยาแต่ละตัว ไม่ลดหรือหยุดยาเอง', '*'],
     ['หยุดยาทั้งหมดแล้วเริ่มสูตรใหม่ในเดือนหน้า', 'ทำให้การรักษาล้มเหลวและต้องเริ่มใหม่', '']
    ] },
  { domain: 'Monitoring and Patient Safety', newInfo: 'ผู้ป่วยรับประทานยาครบ 14 วัน และแพทย์ต้องการยืนยันว่ากำจัดเชื้อสำเร็จ',
    stem: 'การตรวจยืนยันข้อใดถูกต้อง',
    explanation: 'ตามแนวทาง ACG 2024 ควรยืนยันผลการรักษาด้วยการตรวจลมหายใจ ตรวจแอนติเจนในอุจจาระ หรือตรวจจากชิ้นเนื้อหลังจบการรักษาอย่างน้อย 4 สัปดาห์ เพื่อลดผลลบลวง ทีมรักษาต้องวางแผนเว้นยากลุ่ม PPI อย่างน้อย 2 สัปดาห์ และเว้นบิสมัทกับยาปฏิชีวนะอย่างน้อย 4 สัปดาห์ก่อนตรวจ การตรวจแอนติบอดีอาจยังเป็นบวกแม้กำจัดเชื้อแล้ว',
    refs: [0, 1],
    options: [
     ['ตรวจซ้ำในวันสุดท้ายของการรักษาโดยไม่ต้องหยุดยาใด', 'เร็วเกินไปและยาที่ใช้อยู่ทำให้ผลลบลวง', ''],
     ['ไม่ต้องตรวจซ้ำถ้าอาการปวดท้องหายไปแล้วหลังรักษา', 'อาการหายไม่ได้ยืนยันว่ากำจัดเชื้อสำเร็จ', ''],
     ['ตรวจ Serology antibody ซ้ำหลังจบยา 2 สัปดาห์ เพื่อยืนยันว่าเชื้อหายแล้ว', 'แอนติบอดียังเป็นบวกได้นานแม้เชื้อหายแล้ว', ''],
     ['Urea breath test หลังจบยา ≥4 สัปดาห์ และเว้น PPI ก่อนตรวจ ≥2 สัปดาห์', 'ถูกต้อง ลดโอกาสผลลบลวง', '*']
    ] }
 ],
 flashcards: [
  ['สูตรแรกที่ ACG 2024 แนะนำสำหรับ H. pylori', 'Bismuth quadruple therapy 14 วัน: PPI + Bismuth + Tetracycline + Metronidazole'],
  ['Tetracycline ควรแยกจากอะไร', 'แคลเซียม ธาตุเหล็ก แมกนีเซียม อะลูมิเนียม ยาลดกรด และนม'],
  ['ตรวจยืนยันการกำจัดเชื้อเมื่อใด', 'ตาม ACG 2024 ให้ตรวจหลังจบการรักษาอย่างน้อย 4 สัปดาห์ โดยทีมรักษาวางแผนเว้น PPI อย่างน้อย 2 สัปดาห์ และเว้นยาปฏิชีวนะกับบิสมัทอย่างน้อย 4 สัปดาห์ก่อนตรวจ']
 ]
}
];
