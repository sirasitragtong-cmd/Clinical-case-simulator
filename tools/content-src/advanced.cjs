'use strict';
// Advanced tier (tier 3) practice sets. Source-grounded; awaiting qualified clinical review.
const role = 'คุณเป็นนักศึกษาเภสัชศาสตร์ที่ฝึกปฏิบัติงานด้านเภสัชกรรมคลินิกในโรงพยาบาล มีหน้าที่ประเมินข้อมูลผู้ป่วย คำนวณขนาดยา ค้นหาปฏิกิริยาระหว่างยา และวางแผนติดตามความปลอดภัยร่วมกับทีมสหวิชาชีพ ภายใต้การกำกับดูแลของเภสัชกรและแพทย์';

module.exports = [
{
 id: 'TB-001', order: 34, tier: 3, level: 'Advanced', minutes: 9, icon: 'lungs',
 topic: 'Tuberculosis', title: 'Drug-susceptible Pulmonary Tuberculosis with Diabetes: Dosing, Interactions and Hepatotoxicity',
 summary: 'วัณโรคปอด · ขนาดยาตามน้ำหนัก ปฏิกิริยาระหว่างยา และตับอักเสบจากยา',
 skillTags: ['Weight-band Dosing', 'Enzyme Induction', 'Peripheral Neuropathy Prevention', 'Drug-induced Liver Injury'],
 refs: [
  'World Health Organization. WHO consolidated guidelines on tuberculosis. Module 4: treatment: drug-susceptible tuberculosis treatment. Geneva: WHO; 2022.',
  'Nahid P, Dorman SE, Alipanah N, et al. Official American Thoracic Society/Centers for Disease Control and Prevention/Infectious Diseases Society of America Clinical Practice Guidelines: Treatment of Drug-Susceptible Tuberculosis. Clin Infect Dis. 2016;63(7):e147-e195.',
  'Saukkonen JJ, Cohn DL, Jasmer RM, et al. An official ATS statement: hepatotoxicity of antituberculosis therapy. Am J Respir Crit Care Med. 2006;174(8):935-952.',
  'World Health Organization. WHO consolidated operational handbook on tuberculosis. Module 4: treatment and care. 2025. Annex 4, Table A4.1, p. 371.'
 ],
 playerRole: role,
 profile: 'ผู้ป่วยชายไทยอายุ 48 ปี ไอมีเสมหะนาน 4 สัปดาห์ น้ำหนักลด 4 kg และมีไข้ต่ำ ๆ ช่วงเย็น ตรวจเสมหะพบ AFB positive และ Xpert MTB/RIF ตรวจพบเชื้อวัณโรคโดยไม่พบการดื้อ Rifampicin ผล HIV เป็นลบ มีโรคเบาหวานชนิดที่ 2 และดื่มสุราเกือบทุกวัน ค่าการทำงานของตับก่อนเริ่มยาอยู่ในเกณฑ์ปกติ',
 table: [['Age','48 years'],['Sex','Male'],['Body Weight','52 kg'],['Setting','TB clinic, hospital outpatient'],['Sputum AFB','Positive'],['Xpert MTB/RIF','MTB detected, rifampicin resistance not detected'],['HIV','Negative'],['Past Medical History','Type 2 diabetes mellitus'],['Current Medication','Metformin 1,000 mg twice daily; Gliclazide 80 mg twice daily'],['HbA1c','7.4%'],['Baseline ALT','32 U/L (ULN 40 U/L)'],['Baseline Total Bilirubin','0.8 mg/dL'],['eGFR','92 mL/min/1.73 m²'],['Visual Acuity and Color Vision','Normal at baseline'],['Alcohol','Daily drinking'],['Drug Allergy','No known drug allergy']],
 objectives: ['เลือกสูตรยารักษาวัณโรคที่ไวต่อยามาตรฐาน','คำนวณขนาดยาแบบ Fixed-dose combination ตามน้ำหนัก','ประเมินปฏิกิริยาระหว่าง Rifampicin กับยาเบาหวาน','ป้องกันปลายประสาทอักเสบจาก Isoniazid','จัดการตับอักเสบจากยาวัณโรค'],
 questions: [
  { domain: 'Therapeutic Decision', newInfo: '',
    stem: 'สูตรยามาตรฐานสำหรับวัณโรคปอดที่ไวต่อยาในผู้ป่วยรายนี้คือข้อใด',
    explanation: 'WHO 2022 และ ATS/CDC/IDSA 2016 ใช้สูตร 2HRZE/4HR เป็นสูตรมาตรฐาน คือ Isoniazid, Rifampicin, Pyrazinamide และ Ethambutol 2 เดือน ตามด้วย Isoniazid และ Rifampicin อีก 4 เดือน ต้องรับประทานทุกวันจนครบ การหยุดเมื่อเสมหะเป็นลบหรือใช้เฉพาะวันที่ไอ ทำให้กลับเป็นซ้ำและเชื้อดื้อยา Isoniazid เดี่ยว 9 เดือนเป็นสูตรรักษาวัณโรคแฝง',
    refs: [0, 1],
    options: [
     ['HRZE 2 เดือน แล้วหยุดยาได้เมื่อเสมหะกลับเป็นลบ', 'ระยะเวลาไม่พอ เสี่ยงกลับเป็นซ้ำและเชื้อดื้อยา', '!'],
     ['Isoniazid อย่างเดียวทุกวันเป็นเวลา 9 เดือน', 'เป็นสูตรรักษาวัณโรคแฝง ไม่ใช่วัณโรคระยะแสดงอาการ', '!'],
     ['2HRZE/4HR รับประทานทุกวัน รวม 6 เดือน', 'ถูกต้อง เป็นสูตรมาตรฐานสำหรับวัณโรคที่ไวต่อยา', '*'],
     ['2HRZE/4HR แต่รับประทานเฉพาะวันที่ยังมีอาการไอ', 'การรับประทานไม่สม่ำเสมอทำให้รักษาล้มเหลว', '']
    ] },
  { domain: 'Calculation', newInfo: 'โรงพยาบาลใช้ยาเม็ดรวม 4FDC ที่มี Isoniazid 75 mg, Rifampicin 150 mg, Pyrazinamide 400 mg และ Ethambutol 275 mg ต่อเม็ด',
    stem: 'สำหรับผู้ป่วยน้ำหนัก 52 kg ตาราง A4.1 ในคู่มือ WHO ปี 2025 ระบุให้ใช้ยาเม็ดรวม 4FDC (HRZE) วันละกี่เม็ดในระยะเข้มข้น',
    explanation: 'ตาราง A4.1 ในภาคผนวก 4 ของคู่มือ WHO ปี 2025 แยกยาเม็ดรวมออกจากยาแยกเม็ด น้ำหนัก 52 kg อยู่ในคอลัมน์ตั้งแต่ 50 ถึงน้อยกว่า 65 kg เมื่อตัดกับแถว FDC (HRZE) ความแรง 75/150/400/275 mg จะได้ 4 เม็ด ข้อนี้ฝึกอ่านตารางฉบับที่ระบุ เกณฑ์ในคู่มือฉบับอื่นอาจต่างกัน',
    refs: [3],
    options: [
     ['2 เม็ดต่อวัน', 'ในแถวนี้ 2 เม็ดอยู่ในช่วงน้ำหนักตั้งแต่ 25 ถึงน้อยกว่า 30 kg', ''],
     ['4 เม็ดต่อวัน', 'ตรงกับคอลัมน์น้ำหนักตั้งแต่ 50 ถึงน้อยกว่า 65 kg ของตารางที่กำหนด', '*'],
     ['3 เม็ดต่อวัน', 'ในตาราง WHO ฉบับนี้ 3 เม็ดอยู่ในคอลัมน์ตั้งแต่ 30 ถึงน้อยกว่า 35 kg', ''],
     ['5 เม็ดต่อวัน', '5 เม็ดอยู่ในคอลัมน์น้ำหนักตั้งแต่ 65 kg จึงสูงกว่าจำนวนในตารางสำหรับเคสนี้', '!']
    ] },
  { domain: 'Drug Interaction', newInfo: '',
    stem: 'ยาประจำตัวใดที่ต้องติดตามใกล้ชิดหลังเริ่ม Rifampicin และเพราะเหตุใด',
    explanation: 'Rifampicin เป็น Strong inducer ของ CYP3A4, CYP2C9 และเอนไซม์อื่น ทำให้ระดับยาหลายชนิดลดลง รวมถึง Sulfonylurea เช่น Gliclazide จึงเสี่ยงน้ำตาลในเลือดสูง ต้องติดตามระดับน้ำตาลและปรับยา นอกจากนี้ควรแจ้งผู้ป่วยว่าปัสสาวะ น้ำตา และเหงื่ออาจเป็นสีส้มแดงจาก Rifampicin',
    refs: [1],
    options: [
     ['Gliclazide เพราะ Rifampicin เหนี่ยวนำเอนไซม์ทำให้ระดับยาลดลง', 'ถูกต้อง ต้องติดตามระดับน้ำตาลและปรับยา', '*'],
     ['Gliclazide ควรลดขนาดลงครึ่งหนึ่งเพราะ Rifampicin ทำให้ระดับยาสูงขึ้น', 'ทิศทางผิด ระดับ Gliclazide ลดลง การลดขนาดยิ่งทำให้น้ำตาลสูง', ''],
     ['ไม่ต้องติดตามยาเบาหวาน เพราะ Rifampicin มีผลเฉพาะกับยาต้านไวรัส', 'Rifampicin มีปฏิกิริยากับยาหลายกลุ่ม', ''],
     ['Metformin เพราะ Rifampicin ทำให้ระดับ Metformin ลดลงจนไม่ได้ผล', 'ไม่ใช่ปฏิกิริยาหลักที่ต้องจัดการในกรณีนี้', '']
    ] },
  { domain: 'Monitoring and Patient Safety', newInfo: '',
    stem: 'ข้อใดเป็นการป้องกันอาการไม่พึงประสงค์ที่เหมาะสมที่สุดสำหรับผู้ป่วยรายนี้',
    explanation: 'ผู้ป่วยมีเบาหวานและดื่มสุราประจำ ซึ่งเป็นปัจจัยเสี่ยงปลายประสาทอักเสบจาก Isoniazid ATS/CDC/IDSA แนะนำให้ Pyridoxine (Vitamin B6) 25–50 mg ต่อวันร่วมด้วย Vitamin B12 ไม่ได้ป้องกันพิษต่อตาจาก Ethambutol และไม่มีข้อบ่งใช้ Allopurinol หรือ Folic acid ขนาดสูงในกรณีนี้',
    refs: [1],
    options: [
     ['ให้ Vitamin B12 เพื่อป้องกันตาบอดสีจาก Ethambutol', 'Vitamin B12 ไม่ป้องกันพิษต่อเส้นประสาทตา', ''],
     ['ให้ Pyridoxine ร่วมกับ Isoniazid เพื่อป้องกันปลายประสาทอักเสบ', 'ถูกต้อง ผู้ป่วยมีปัจจัยเสี่ยงหลายข้อ', '*'],
     ['ให้ Allopurinol เพื่อป้องกันปวดข้อจาก Pyrazinamide', 'Allopurinol ไม่แนะนำสำหรับป้องกันในกรณีนี้', ''],
     ['ให้ Folic acid ขนาดสูงทุกวันเพื่อป้องกันตับอักเสบจาก Rifampicin และ Isoniazid', 'Folic acid ไม่ป้องกันตับอักเสบจากยา', '']
    ] },
  { domain: 'Monitoring and Patient Safety', newInfo: 'สัปดาห์ที่ 3 ผู้ป่วยมีคลื่นไส้ อาเจียน และตาเหลือง ALT 210 U/L (ULN 40 U/L) และ Total bilirubin 3.2 mg/dL',
    stem: 'การจัดการข้อใดเหมาะสมที่สุด',
    explanation: 'ATS 2006 แนะนำให้หยุดยาที่เป็นพิษต่อตับเมื่อ ALT ตั้งแต่ 3 เท่าของค่าปกติร่วมกับมีอาการ หรือตั้งแต่ 5 เท่าแม้ไม่มีอาการ หรือมีดีซ่าน ผู้ป่วยมี ALT ประมาณ 5 เท่าร่วมกับอาการและดีซ่าน จึงต้องหยุด Isoniazid, Rifampicin และ Pyrazinamide และส่งพบแพทย์โดยเร็ว เมื่อค่าตับดีขึ้นแพทย์จะพิจารณาเริ่มยาทีละตัว',
    refs: [2, 1],
    options: [
     ['ให้ยาต่อตามเดิมและนัดตรวจค่าตับซ้ำอีก 3 เดือน', 'เสี่ยงตับวายจากยา ต้องหยุดยาทันที', '!'],
     ['ลดขนาด Rifampicin ลงครึ่งหนึ่งแล้วให้ยาตัวอื่นต่อ', 'Isoniazid และ Pyrazinamide ก็เป็นพิษต่อตับ การลดยาตัวเดียวไม่พอ', '!'],
     ['หยุดเฉพาะ Ethambutol เพราะเป็นสาเหตุหลักของตับอักเสบ แล้วให้ยาอีก 3 ตัวต่อ', 'Ethambutol ไม่ใช่ยาที่เป็นพิษต่อตับหลัก', ''],
     ['หยุด Isoniazid, Rifampicin และ Pyrazinamide แล้วส่งพบแพทย์โดยเร็ว', 'ถูกต้อง เข้าเกณฑ์หยุดยาตามแนวทาง ATS', '*']
    ] }
 ],
 flashcards: [
  ['สูตรมาตรฐานวัณโรคที่ไวต่อยา', '2HRZE/4HR รวม 6 เดือน รับประทานทุกวัน'],
  ['เกณฑ์หยุดยาวัณโรคจากตับอักเสบ', 'ALT ≥3 เท่าของค่าปกติร่วมกับอาการ หรือ ≥5 เท่าแม้ไม่มีอาการ หรือมีดีซ่าน'],
  ['ใครควรได้ Pyridoxine ร่วมกับ Isoniazid', 'ผู้ป่วยเบาหวาน ดื่มสุรา ขาดสารอาหาร HIV โรคไต หญิงตั้งครรภ์และให้นมบุตร']
 ]
},
{
 id: 'AF-001', order: 35, tier: 3, level: 'Advanced', minutes: 9, icon: 'heart',
 topic: 'Atrial Fibrillation', title: 'Atrial Fibrillation in an Older Adult: Stroke Prevention and Apixaban Dosing',
 summary: 'หัวใจห้องบนสั่นพลิ้ว · ประเมินความเสี่ยงและใช้ยาต้านการแข็งตัวของเลือด',
 skillTags: ['Risk Score Calculation', 'DOAC Dosing', 'Rate Control', 'Bleeding Risk'],
 refs: [
  'Joglar JA, Chung MK, Armbruster AL, et al. 2023 ACC/AHA/ACCP/HRS Guideline for the Diagnosis and Management of Atrial Fibrillation. Circulation. 2024;149(1):e1-e156.',
  'Bristol-Myers Squibb Company. ELIQUIS (apixaban) tablets: Prescribing Information.'
 ],
 playerRole: role,
 profile: 'ผู้ป่วยหญิงไทยอายุ 82 ปี มีอาการใจสั่นและเหนื่อยง่ายขึ้นมา 1 สัปดาห์ คลื่นไฟฟ้าหัวใจพบ Atrial fibrillation แพทย์เตรียมเริ่มยาป้องกันโรคหลอดเลือดสมอง มีโรคความดันโลหิตสูงและเบาหวานชนิดที่ 2 ไม่เคยเป็นโรคหลอดเลือดสมองหรือหัวใจล้มเหลว ผล Echocardiogram ไม่พบลิ้นหัวใจไมตรัลตีบและไม่มีลิ้นหัวใจเทียม ผู้ป่วยมักรับประทาน Ibuprofen เมื่อปวดเข่า',
 table: [['Age','82 years'],['Sex','Female'],['Body Weight','55 kg'],['Setting','Cardiology clinic'],['ECG','Atrial fibrillation, ventricular rate 112 bpm'],['Blood Pressure','136/82 mmHg'],['Echocardiogram','LVEF 60%, no mitral stenosis, no prosthetic valve'],['Past Medical History','Hypertension; type 2 diabetes mellitus'],['History of Stroke, TIA, Heart Failure or Vascular Disease','None'],['Serum Creatinine','1.1 mg/dL'],['Hemoglobin','12.5 g/dL'],['Current Medication','Amlodipine 5 mg once daily; Metformin 500 mg twice daily; Ibuprofen 400 mg as needed'],['Drug Allergy','No known drug allergy']],
 objectives: ['คำนวณ CHA2DS2-VASc score','เลือกยาต้านการแข็งตัวของเลือดและขนาด Apixaban ตามเกณฑ์ปรับขนาด','เลือกยาควบคุมอัตราการเต้นของหัวใจ','ค้นหาปฏิกิริยาระหว่างยาที่เพิ่มความเสี่ยงเลือดออก','แนะนำการจัดการเมื่อลืมรับประทานยา'],
 questions: [
  { domain: 'Calculation', newInfo: '',
    stem: 'CHA2DS2-VASc score ของผู้ป่วยรายนี้เท่ากับเท่าใด',
    explanation: 'CHA2DS2-VASc ให้คะแนน Congestive heart failure 1, Hypertension 1, Age ≥75 ปี 2, Diabetes 1, Stroke/TIA 2, Vascular disease 1, Age 65–74 ปี 1 และ Sex category (female) 1 ผู้ป่วยได้ความดันโลหิตสูง 1 + อายุ ≥75 ปี 2 + เบาหวาน 1 + เพศหญิง 1 = 5 คะแนน แนวทาง 2023 ACC/AHA/ACCP/HRS แนะนำยาต้านการแข็งตัวของเลือดเมื่อคะแนนตั้งแต่ 3 ในเพศหญิง',
    refs: [0],
    options: [
     ['3 คะแนน', 'นับอายุ ≥75 ปีเป็น 1 คะแนน และไม่ได้นับเพศหญิง', ''],
     ['5 คะแนน', 'ถูกต้อง: ความดัน 1 + อายุ 2 + เบาหวาน 1 + เพศหญิง 1', '*'],
     ['6 คะแนน', 'นับ Vascular disease ทั้งที่ผู้ป่วยไม่มี', ''],
     ['7 คะแนน', 'นับประวัติ Stroke/TIA ทั้งที่ผู้ป่วยไม่มี', '']
    ] },
  { domain: 'Therapeutic Decision', newInfo: '',
    stem: 'การป้องกันโรคหลอดเลือดสมองข้อใดเหมาะสมที่สุดสำหรับผู้ป่วยรายนี้',
    explanation: 'แนวทาง 2023 แนะนำ DOAC มากกว่า Warfarin ในผู้ที่ไม่มีลิ้นหัวใจเทียมชนิดกลไกหรือ Moderate–severe mitral stenosis ตามเอกสารกำกับยา Apixaban ให้ลดขนาดเป็น 2.5 mg วันละ 2 ครั้ง เมื่อมีอย่างน้อย 2 ใน 3 ข้อ ได้แก่ อายุ ≥80 ปี น้ำหนัก ≤60 kg และ Serum creatinine ≥1.5 mg/dL ผู้ป่วยมีอายุ 82 ปีและน้ำหนัก 55 kg จึงเข้าเกณฑ์ Aspirin เดี่ยวไม่แนะนำสำหรับป้องกันโรคหลอดเลือดสมองใน AF',
    refs: [0, 1],
    options: [
     ['Apixaban 5 mg วันละ 2 ครั้ง', 'ผู้ป่วยเข้าเกณฑ์ลดขนาด 2 ข้อ ขนาดนี้สูงเกินและเพิ่มความเสี่ยงเลือดออก', '!'],
     ['Apixaban 2.5 mg วันละ 2 ครั้ง', 'ถูกต้อง เข้าเกณฑ์ลดขนาด: อายุ ≥80 ปี และน้ำหนัก ≤60 kg', '*'],
     ['Aspirin 81 mg วันละครั้งแทนยาต้านการแข็งตัวของเลือด', 'Aspirin เดี่ยวป้องกันโรคหลอดเลือดสมองใน AF ได้ไม่เพียงพอ', '!'],
     ['Apixaban 2.5 mg วันละครั้ง', 'ความถี่ไม่ถูกต้อง Apixaban ใช้วันละ 2 ครั้ง', '']
    ] },
  { domain: 'Therapeutic Decision', newInfo: 'ผู้ป่วยยังใจสั่น อัตราการเต้นของหัวใจขณะพัก 112 ครั้งต่อนาที LVEF 60%',
    stem: 'การควบคุมอัตราการเต้นของหัวใจข้อใดเหมาะสมที่สุด',
    explanation: 'แนวทาง 2023 แนะนำ Beta-blocker หรือ Non-dihydropyridine calcium channel blocker สำหรับควบคุมอัตราการเต้นของหัวใจในผู้ที่ LVEF มากกว่า 40% โดยเริ่มขนาดต่ำและปรับตามอาการ Dihydropyridine เช่น Nifedipine ไม่ลดอัตราการเต้นของหัวใจและอาจทำให้เต้นเร็วขึ้น และไม่ใช้ยาต้านหัวใจเต้นผิดจังหวะ 2 ชนิดร่วมกันในลักษณะนี้',
    refs: [0],
    options: [
     ['เริ่ม Beta-blocker เช่น Bisoprolol ขนาดต่ำ แล้วปรับตามอัตราการเต้นของหัวใจ', 'ถูกต้อง เหมาะกับผู้ที่ LVEF ปกติ', '*'],
     ['ไม่ต้องควบคุม เพราะอัตราการเต้น 112 ครั้งต่อนาทีถือว่าอยู่ในเกณฑ์ปกติ', 'ผู้ป่วยมีอาการและอัตราสูงกว่าเป้าหมาย', ''],
     ['ใช้ Amiodarone ขนาดสูงร่วมกับ Dronedarone เพื่อให้หัวใจกลับจังหวะเร็วขึ้น', 'การใช้ร่วมกันเพิ่มความเสี่ยงหัวใจเต้นผิดจังหวะรุนแรง', '!'],
     ['หยุด Amlodipine แล้วเปลี่ยนเป็น Nifedipine ชนิดออกฤทธิ์สั้นขนาดสูงเพื่อลดชีพจร', 'Dihydropyridine ไม่ลดอัตราการเต้นของหัวใจ', '']
    ] },
  { domain: 'Drug Interaction', newInfo: 'แพทย์เริ่ม Apixaban แล้ว ผู้ป่วยถามว่าจะรับประทาน Ibuprofen ต่อได้หรือไม่เมื่อปวดเข่า',
    stem: 'คำแนะนำข้อใดเหมาะสมที่สุด',
    explanation: 'NSAIDs ยับยั้งการทำงานของเกล็ดเลือดและระคายเคืองทางเดินอาหาร เมื่อใช้ร่วมกับ Apixaban เพิ่มความเสี่ยงเลือดออกอย่างมีนัยสำคัญ ควรหลีกเลี่ยงและเลือกยาที่ปลอดภัยกว่า เช่น Paracetamol หรือยาทาเฉพาะที่ตามดุลยพินิจของแพทย์ การหยุด Apixaban เองเพิ่มความเสี่ยงโรคหลอดเลือดสมอง',
    refs: [1, 0],
    options: [
     ['ใช้ Ibuprofen ได้ตามเดิม เพราะ Apixaban ไม่มีปฏิกิริยากับยาแก้ปวด', 'NSAIDs เพิ่มความเสี่ยงเลือดออกเมื่อใช้ร่วมกับ Apixaban', '!'],
     ['เปลี่ยนเป็น Aspirin 300 mg เพื่อใช้แก้ปวดเข่าแทน', 'Aspirin เพิ่มความเสี่ยงเลือดออกเช่นกัน', '!'],
     ['หลีกเลี่ยง Ibuprofen เพราะเพิ่มความเสี่ยงเลือดออกเมื่อใช้ร่วมกับ Apixaban', 'ถูกต้อง และควรเลือกยาแก้ปวดที่ปลอดภัยกว่า', '*'],
     ['หยุด Apixaban ในวันที่ต้องรับประทาน Ibuprofen แล้วค่อยเริ่มยาใหม่ในวันถัดไป', 'การหยุดยาต้านการแข็งตัวของเลือดเพิ่มความเสี่ยงโรคหลอดเลือดสมอง', '!']
    ] },
  { domain: 'Counseling', newInfo: 'ผู้ป่วยถามว่าถ้าลืมรับประทาน Apixaban มื้อเช้า แล้วนึกได้ตอนบ่ายควรทำอย่างไร',
    stem: 'คำแนะนำข้อใดถูกต้องตามเอกสารกำกับยา',
    explanation: 'เอกสารกำกับยา Apixaban ระบุว่าหากลืมรับประทาน ให้รับประทานทันทีที่นึกได้ภายในวันเดียวกัน แล้วกลับไปรับประทานวันละ 2 ครั้งตามเดิม ไม่ควรเพิ่มเป็น 2 เท่าเพื่อชดเชย การหยุดยาเองหรือเปลี่ยนวิธีใช้ทำให้ระดับยาไม่เหมาะสม',
    refs: [1],
    options: [
     ['รับประทาน 2 เม็ดพร้อมกันในมื้อเย็นเพื่อชดเชยมื้อที่ลืมไป', 'การเพิ่มเป็น 2 เท่าเพิ่มความเสี่ยงเลือดออก', '!'],
     ['รับประทานทันทีที่นึกได้ในวันเดียวกัน แล้วกลับไปตามเวลาเดิม', 'ถูกต้อง และไม่เพิ่มขนาดเป็น 2 เท่า', '*'],
     ['หยุดยา 1 สัปดาห์แล้วค่อยเริ่มใหม่เพื่อป้องกันเลือดออก', 'การหยุดยาเพิ่มความเสี่ยงโรคหลอดเลือดสมอง', '!'],
     ['เปลี่ยนเป็น 5 mg วันละครั้งตอนเย็น เพื่อจะได้ไม่ลืมรับประทานยาอีก', 'ไม่ใช่วิธีใช้ที่ได้รับการรับรองและไม่ตรงกับขนาดที่เหมาะสม', '']
    ] }
 ],
 flashcards: [
  ['เกณฑ์ลดขนาด Apixaban ใน AF', 'มีอย่างน้อย 2 ใน 3 ข้อ: อายุ ≥80 ปี น้ำหนัก ≤60 kg Serum creatinine ≥1.5 mg/dL → 2.5 mg วันละ 2 ครั้ง'],
  ['CHA2DS2-VASc ข้อที่ได้ 2 คะแนน', 'อายุ ≥75 ปี และประวัติ Stroke/TIA/Thromboembolism'],
  ['ลืม Apixaban ทำอย่างไร', 'รับประทานทันทีที่นึกได้ในวันเดียวกัน แล้วกลับไปตามเวลาเดิม ไม่เพิ่มเป็น 2 เท่า']
 ]
},
{
 id: 'HF-001', order: 36, tier: 3, level: 'Advanced', minutes: 9, icon: 'pulse',
 topic: 'Heart Failure', title: 'Heart Failure with Reduced Ejection Fraction: Optimizing Guideline-directed Therapy',
 summary: 'หัวใจล้มเหลวชนิด HFrEF · ยาหลัก 4 กลุ่มและยาที่ควรหลีกเลี่ยง',
 skillTags: ['Medication Review', 'GDMT Optimization', 'ARNI Transition', 'Potassium Monitoring'],
 refs: [
  'Heidenreich PA, Bozkurt B, Aguilar D, et al. 2022 AHA/ACC/HFSA Guideline for the Management of Heart Failure. Circulation. 2022;145(18):e895-e1032.',
  'Novartis Pharmaceuticals Corporation. ENTRESTO (sacubitril and valsartan) tablets: Prescribing Information.',
  'AstraZeneca. FARXIGA (dapagliflozin) tablets: Prescribing Information.'
 ],
 playerRole: role,
 profile: 'ผู้ป่วยชายไทยอายุ 64 ปี เหนื่อยง่ายเมื่อเดินขึ้นบันได 1 ชั้น และขาบวมเล็กน้อย ผล Echocardiogram พบ LVEF 30% ได้รับการวินิจฉัย Heart failure with reduced ejection fraction (HFrEF) ปัจจุบันไม่มีภาวะน้ำเกินรุนแรง มีโรคความดันโลหิตสูงและเบาหวานชนิดที่ 2 ได้รับ Diltiazem มาตั้งแต่ก่อนวินิจฉัย และซื้อ Naproxen รับประทานเองเพราะปวดหลัง',
 table: [['Age','64 years'],['Sex','Male'],['Body Weight','70 kg'],['Setting','Heart failure clinic'],['NYHA Class','II–III'],['LVEF','30%'],['Blood Pressure','118/72 mmHg'],['Heart Rate','88 bpm, sinus rhythm'],['Serum Potassium','4.6 mmol/L'],['Serum Creatinine','1.3 mg/dL'],['eGFR','58 mL/min/1.73 m²'],['Serum Sodium','136 mmol/L'],['Current Medication','Enalapril 10 mg twice daily; Furosemide 40 mg once daily; Diltiazem 60 mg three times daily; Metformin 500 mg twice daily; Naproxen 250 mg as needed'],['Drug Allergy','No known drug allergy']],
 objectives: ['ค้นหายาที่ทำให้ HFrEF แย่ลง','วางแผนยาหลัก 4 กลุ่มตามแนวทาง 2022 AHA/ACC/HFSA','เปลี่ยน ACE inhibitor เป็น ARNI อย่างปลอดภัย','ติดตามโพแทสเซียมและการทำงานของไตหลังเริ่ม MRA','ให้คำแนะนำ Sick day rules ของ SGLT2 inhibitor'],
 questions: [
  { domain: 'DRP', newInfo: '',
    stem: 'ยาใดที่ควรเสนอให้หยุดก่อน เพราะทำให้ HFrEF แย่ลง',
    explanation: 'แนวทาง 2022 AHA/ACC/HFSA ระบุว่า Non-dihydropyridine calcium channel blocker เช่น Diltiazem และ Verapamil เป็นอันตรายในผู้ป่วย HFrEF เพราะกดการบีบตัวของหัวใจ และ NSAIDs ทำให้คั่งน้ำและเกลือ ไตทำงานแย่ลง และเพิ่มการนอนโรงพยาบาล ส่วน Enalapril, Furosemide และ Metformin มีบทบาทที่เหมาะสมในผู้ป่วยรายนี้',
    refs: [0],
    options: [
     ['Furosemide และ Metformin', 'Furosemide ช่วยลดภาวะน้ำเกิน และ Metformin ใช้ได้เมื่อ eGFR 58', ''],
     ['Enalapril และ Furosemide', 'Enalapril เป็นยาหลักที่ลดอัตราการตาย', '!'],
     ['Diltiazem และ Naproxen', 'ถูกต้อง ทั้งสองยาทำให้หัวใจล้มเหลวแย่ลง', '*'],
     ['Metformin และ Enalapril', 'ทั้งสองยาไม่ได้ทำให้ HFrEF แย่ลง', '']
    ] },
  { domain: 'Therapeutic Decision', newInfo: 'หลังหยุด Diltiazem และ Naproxen ผู้ป่วยอยู่ในภาวะ Euvolemia',
    stem: 'ข้อใดเป็นยาที่ควรเพิ่มเพื่อให้ครบยาหลักของ HFrEF',
    explanation: 'ยาหลัก 4 กลุ่มของ HFrEF ได้แก่ Renin-angiotensin system inhibitor (ARNI, ACE inhibitor หรือ ARB), Evidence-based beta-blocker (Bisoprolol, Carvedilol หรือ Metoprolol succinate), Mineralocorticoid receptor antagonist และ SGLT2 inhibitor ผู้ป่วยได้ Enalapril แล้ว จึงควรเพิ่มอีก 3 กลุ่ม Aliskiren ร่วมกับ ACE inhibitor เพิ่มความเสี่ยงโพแทสเซียมสูงและไตเสื่อม',
    refs: [0],
    options: [
     ['Atenolol, Digoxin และ Nifedipine', 'ไม่ใช่ยาที่มีหลักฐานลดอัตราการตายใน HFrEF', ''],
     ['Bisoprolol, Spironolactone และ Dapagliflozin', 'ถูกต้อง ครบยาหลักเมื่อรวมกับ Enalapril', '*'],
     ['Metoprolol tartrate, Amlodipine และ Aliskiren', 'ไม่ใช่ Beta-blocker ที่มีหลักฐาน และ Aliskiren ร่วมกับ ACE inhibitor เพิ่มความเสี่ยง', '!'],
     ['Ivabradine, Hydralazine และ Verapamil', 'Verapamil เป็นอันตรายใน HFrEF', '!']
    ] },
  { domain: 'Medication Reconciliation', newInfo: 'แพทย์ต้องการเปลี่ยน Enalapril เป็น Sacubitril/Valsartan',
    stem: 'วิธีเปลี่ยนยาข้อใดถูกต้อง',
    explanation: 'Sacubitril ยับยั้ง Neprilysin ซึ่งร่วมกับ ACE inhibitor ทำให้ Bradykinin สะสมและเสี่ยง Angioedema เอกสารกำกับยาและแนวทาง 2022 กำหนดให้หยุด ACE inhibitor อย่างน้อย 36 ชั่วโมงก่อนเริ่ม Sacubitril/Valsartan การหยุดนาน 7 วันทำให้ผู้ป่วยขาดยาโดยไม่จำเป็น',
    refs: [1, 0],
    options: [
     ['เริ่ม Sacubitril/Valsartan พร้อม Enalapril ในวันเดียวกันเพื่อเสริมฤทธิ์', 'เสี่ยง Angioedema รุนแรง ห้ามใช้ร่วมกัน', '!'],
     ['หยุด Enalapril อย่างน้อย 36 ชั่วโมงก่อนเริ่ม Sacubitril/Valsartan', 'ถูกต้อง ลดความเสี่ยง Angioedema', '*'],
     ['ไม่ต้องหยุด Enalapril เพียงลดขนาดลงครึ่งหนึ่งระหว่างเริ่มยาใหม่', 'ยังเสี่ยง Angioedema จากการใช้ร่วมกัน', '!'],
     ['หยุด Enalapril 7 วันก่อนเริ่ม เพื่อให้แน่ใจว่ายาหมดฤทธิ์', 'นานเกินจำเป็นและทำให้ขาดยาหลัก', '']
    ] },
  { domain: 'Monitoring and Patient Safety', newInfo: 'แพทย์เริ่ม Spironolactone 12.5 mg วันละครั้ง',
    stem: 'แผนการติดตามข้อใดเหมาะสมที่สุด',
    explanation: 'แนวทาง 2022 แนะนำ MRA เมื่อ eGFR มากกว่า 30 mL/min/1.73 m² และ Potassium น้อยกว่า 5.0 mmol/L และต้องตรวจ Potassium และ Creatinine ตั้งแต่ช่วงแรกหลังเริ่มยา เช่น ภายใน 1 สัปดาห์ แล้วติดตามต่อเนื่อง การให้ Potassium เสริมเป็นประจำร่วมกับ MRA และ ACE inhibitor เสี่ยง Hyperkalemia',
    refs: [0],
    options: [
     ['ไม่ต้องตรวจ Potassium เพราะ Furosemide ช่วยขับ Potassium อยู่แล้ว', 'ยังเสี่ยง Hyperkalemia โดยเฉพาะเมื่อใช้ร่วมกับ ACE inhibitor', '!'],
     ['ให้ Potassium chloride เสริมทุกวันร่วมกับ Spironolactone', 'เพิ่มความเสี่ยง Hyperkalemia รุนแรง', '!'],
     ['ตรวจ Potassium และ Creatinine ภายใน 1 สัปดาห์หลังเริ่มยา', 'ถูกต้อง ช่วยตรวจพบ Hyperkalemia และไตเสื่อมได้เร็ว', '*'],
     ['ตรวจ Potassium ครั้งแรกหลังเริ่มยาไปแล้ว 6 เดือน', 'ช้าเกินไปสำหรับการตรวจพบ Hyperkalemia', '']
    ] },
  { domain: 'Counseling', newInfo: 'แพทย์เริ่ม Dapagliflozin 10 mg วันละครั้ง',
    stem: 'คำแนะนำข้อใดถูกต้องที่สุด',
    explanation: 'SGLT2 inhibitor ใช้ใน HFrEF ได้โดยไม่ขึ้นกับระดับน้ำตาล ควรแนะนำ Sick day rules คือหยุดยาชั่วคราวเมื่อเจ็บป่วยเฉียบพลัน รับประทานอาหารหรือดื่มน้ำไม่ได้ หรือก่อนผ่าตัด เพื่อลดความเสี่ยง Euglycemic diabetic ketoacidosis และภาวะขาดน้ำ ควรติดตามน้ำหนักและปรับยาขับปัสสาวะตามแพทย์ ไม่ควรหยุด Furosemide เอง',
    refs: [2, 0],
    options: [
     ['หยุดยาชั่วคราวเมื่อเจ็บป่วยเฉียบพลัน รับประทานอาหารไม่ได้ หรือก่อนผ่าตัด', 'ถูกต้อง ลดความเสี่ยง Ketoacidosis และภาวะขาดน้ำ', '*'],
     ['เพิ่มขนาด Dapagliflozin เป็น 2 เท่าในวันที่รับประทานอาหารไม่ได้เพื่อคุมน้ำตาล', 'เพิ่มความเสี่ยง Ketoacidosis และภาวะขาดน้ำ', '!'],
     ['หยุด Furosemide ทันทีเมื่อเริ่มยาใหม่ โดยไม่ต้องติดตามน้ำหนักตัว', 'อาจเกิดน้ำเกินกลับมา ต้องปรับยาตามแพทย์และติดตามน้ำหนัก', ''],
     ['ใช้ Dapagliflozin เมื่อ HbA1c สูงกว่า 9% และหยุดเมื่อน้ำตาลกลับมาปกติ', 'ใช้ใน HFrEF ได้โดยไม่ขึ้นกับระดับน้ำตาล', '']
    ] }
 ],
 flashcards: [
  ['ยาหลัก 4 กลุ่มของ HFrEF', 'ARNI/ACE inhibitor/ARB, Evidence-based beta-blocker, MRA และ SGLT2 inhibitor'],
  ['ระยะหยุด ACE inhibitor ก่อนเริ่ม ARNI', 'อย่างน้อย 36 ชั่วโมง'],
  ['ยาที่ควรหลีกเลี่ยงใน HFrEF', 'Non-dihydropyridine CCB (Diltiazem, Verapamil), NSAIDs และ Thiazolidinedione']
 ]
}
];
