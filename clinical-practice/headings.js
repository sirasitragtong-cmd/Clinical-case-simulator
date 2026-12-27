// MCS | Neutral headings and practice goals shown before the learner answers.
'use strict';
// Learning objectives and full clinical titles can name the classification
// being tested. Keep those records intact, and use neutral headings before
// the learner commits an answer. These names apply only to the practice UI.
const previewNamesTh=Object.freeze({
 "HTN-001": "ความดันและสุขภาพไต",
 "DM-001": "เบาหวานและสุขภาพไต",
 "ASTH-001": "อาการหอบและการใช้ยาพ่น",
 "COPD-001": "ประเมินอาการทางเดินหายใจ",
 "CELL-001": "ผิวหนังแดงและเจ็บ",
 "RXR-001": "ทบทวนใบสั่งยาป้องกันเชื้อราในผู้ป่วยโรคเลือด",
 "RXR-002": "ติดตามการใช้ฮอร์โมนไทรอยด์ทดแทน",
 "RXR-003": "การจ่ายยาระยะยาวในคลินิกโรคข้อ",
 "RXR-004": "ยาลดไขมันและยาอื่นที่ใช้ร่วมกัน",
 "QD-001": "พื้นฐานเภสัชศาสตร์และรูปแบบยา",
 "QD-002": "พันธุกรรม ปฏิกิริยาระหว่างยา และความปลอดภัย",
 "QD-003": "เภสัชวิทยาและการใช้ยาอย่างปลอดภัย",
 "QD-004": "การตัดสินใจในร้านยาชุมชน",
 "CD-001": "คำนวณขนาดยา อัตราหยด และการเจือจาง",
 "CD-002": "คำนวณเกลือแร่และขนาดยาที่ใช้รักษา",
 "CS-001": "ค้นหาปัญหาจากการใช้ยา",
 "CS-002": "ให้คำปรึกษาผู้ป่วย",
 "CS-003": "ทบทวนรายการยาและประเมินอาการไม่พึงประสงค์",
 "CS-004": "รายงานอาการไม่พึงประสงค์ ให้ข้อมูลยา และส่งต่อ",
 "ADR-001": "ประเมินอาการหลังใช้ยา",
 "BIP-001": "ติดตามการใช้ลิเทียม",
 "NEO-001": "ทารกคลอดก่อนกำหนด",
 "EPI-001": "ติดตามการใช้ยากันชัก",
 "CALC-001": "การคำนวณทางเภสัชกรรม",
 "AWS-001": "ประเมินการหยุดดื่มแอลกอฮอล์",
 "DIAR-001": "ถ่ายเหลวก่อนวันสอบ",
 "AR-001": "จามและคัดจมูก",
 "DENG-001": "ไข้สูงและปวดศีรษะ",
 "PAIN-001": "ปวดเข่าทั้งสองข้าง",
 "UTI-001": "ปัสสาวะแสบขัด",
 "SMK-001": "ปรึกษาเรื่องการสูบบุหรี่",
 "GOUT-001": "ปวดบวมที่โคนนิ้วหัวแม่เท้า",
 "PREG-001": "ทบทวนยาในช่วงตั้งครรภ์",
 "HP-001": "ปวดแสบท้องตอนท้องว่าง",
 "TB-001": "ไอมีเสมหะต่อเนื่อง",
 "AF-001": "ใจสั่นและเหนื่อยง่าย",
 "HF-001": "เหนื่อยเมื่อขึ้นบันได"
});
function practiceThaiHeading(id){
  return Object.hasOwn(previewNamesTh,id) ? previewNamesTh[id] : null;
}
const previewNames=Object.freeze({
 "HTN-001": "Hypertension and Kidney Health",
 "DM-001": "Type 2 Diabetes and Kidney Health",
 "ASTH-001": "Asthma Symptoms and Inhaler Use",
 "COPD-001": "COPD Assessment and Respiratory Care",
 "CELL-001": "Skin Redness and Pain",
 "ADR-001": "Assessing a Reaction to Medication",
 "BIP-001": "Bipolar Disorder and Lithium Monitoring",
 "NEO-001": "Clinical Assessment of a Preterm Infant",
 "EPI-001": "Epilepsy and Medication Monitoring",
 "AR-001": "Allergic Rhinitis and Nasal Spray Use",
 "PAIN-001": "Knee Pain and Over-the-Counter Medicines",
 "UTI-001": "Urinary Symptoms and Medication History",
 "SMK-001": "Smoking History and Planning to Quit",
 "GOUT-001": "Gout and Long-Term Care",
 "HP-001": "Choosing and Monitoring H. pylori Therapy",
 "TB-001": "Pulmonary Tuberculosis and Diabetes",
 "AF-001": "Atrial Fibrillation and Stroke Prevention"
});
function practiceHeading(id,original){
 return Object.hasOwn(previewNames,id)?previewNames[id]:original;
}
function practiceTopic(id,original){
 if(id==='CELL-001')return 'Skin and Soft Tissue';
 if(id==='NEO-001')return 'Neonatal Care';
 return original||'Integrated Clinical Case';
}
// Full objectives can give away later decisions. Show the tasks first and
// keep the original wording available with the completed session review.
const previewSkills=Object.freeze({
 "HTN-001":[
  ["อ่านค่าความดันที่บ้านและที่คลินิก","เปรียบเทียบทางเลือกของยาและวางแผนติดตามการทำงานของไต"],
  ["Interpret home and clinic blood pressure readings.","Compare medicines and plan kidney monitoring."]
 ],
 "DM-001":[
  ["ประเมินการทำงานของไตและระดับน้ำตาล","เลือกยาให้เหมาะกับผลตรวจและสังเกตอาการที่ต้องรีบดูแล"],
  ["Assess kidney function and blood glucose.","Match treatment to lab results and recognise urgent symptoms."]
 ],
 "ASTH-001":[
  ["แปลผลตรวจสมรรถภาพปอดและประเมินการควบคุมอาการ","เปรียบเทียบยาสูดและวางแผนเมื่อหายใจลำบากขึ้น"],
  ["Interpret lung function and assess symptom control.","Compare inhalers and plan for worsening breathlessness."]
 ],
 "COPD-001":[
  ["อ่านผลตรวจปอดและจัดกลุ่มจากอาการกับประวัติกำเริบ","เลือกยาสูดและประเมินผลตรวจเมื่ออาการเปลี่ยน"],
  ["Use spirometry, symptoms and exacerbation history to classify disease.","Compare inhalers and interpret tests as symptoms change."]
 ],
 "CELL-001":[
  ["แยกลักษณะรอยโรคและสัญญาณที่ต้องส่งต่อ","ประเมินทางเลือกในการรักษาและคำนวณจำนวนยา"],
  ["Distinguish skin findings and recognise referral signs.","Compare treatments and calculate the quantity to supply."]
 ],
 "ADR-001":[
  ["ซักประวัติและแยกชนิดของอาการหลังได้รับยา","ประเมินความเร่งด่วน คำนวณขนาดยาและวางแผนเฝ้าระวัง"],
  ["Use medication history to distinguish types of reactions.","Assess urgency, calculate a dose and plan monitoring."]
 ],
 "BIP-001":[
  ["แปลผลระดับยาโดยดูเวลาที่เก็บเลือด","ทบทวนยาที่ใช้ร่วมกันและวางแผนดูแลเมื่อมีอาการผิดปกติ"],
  ["Interpret a drug level using the blood sampling time.","Review other medicines and plan how to respond to new symptoms."]
 ],
 "NEO-001":[
  ["ประเมินปัจจัยเสี่ยงและอาการในทารกคลอดก่อนกำหนด","เลือกยา คำนวณขนาดและวางแผนติดตามระดับยา"],
  ["Assess risk factors and symptoms in a preterm infant.","Compare treatments, calculate doses and plan drug monitoring."]
 ],
 "EPI-001":[
  ["อ่านผลระดับยาและประเมินผลจากยาที่ใช้ร่วมกัน","วางแผนการรักษาเมื่อเตรียมตั้งครรภ์หรือเมื่อเกิดอาการฉุกเฉิน"],
  ["Interpret drug levels and assess interactions.","Plan care for pregnancy or a seizure emergency."]
 ],
 "CALC-001":[
  ["ประเมินการทำงานของไตและทบทวนขนาดยา","คำนวณปริมาตร อัตราหยดและประเมินผลระหว่างรักษา"],
  ["Estimate kidney function and review dosing.","Calculate volume and infusion rate, then assess monitoring results."]
 ],
 "RXR-001":[
  ["เทียบรูปแบบและวิธีใช้ยาบนใบสั่งกับยาที่เตรียม","พิจารณาว่าควรตรวจสอบอะไรเพิ่มก่อนส่งมอบยา"],
  ["Compare the prescribed formulation and directions with the prepared product.","Decide what to verify before dispensing."]
 ],
 "RXR-002":[
  ["ตรวจขนาดยาและหน่วยบนใบสั่งกับฉลากยา","วางแผนเวลาใช้ยาให้เข้ากับกิจวัตรของผู้ป่วย"],
  ["Check doses and units on the prescription and label.","Plan a dosing schedule around the patient’s routine."]
 ],
 "RXR-003":[
  ["ตรวจความถี่และระยะเวลาที่สั่งใช้ยา","เทียบคำสั่งกับยาที่จัดและวางแผนสื่อสารกับผู้สั่งยา"],
  ["Review prescribed frequency and duration.","Check the prepared supply and plan what to discuss with the prescriber."]
 ],
 "RXR-004":[
  ["ทบทวนยาที่ใช้อยู่ร่วมกับยาใหม่","เปรียบเทียบวิธีจัดการความเสี่ยงและสิ่งที่ควรแจ้งผู้สั่งยา"],
  ["Review current medicines alongside the new prescription.","Compare risk management options and discuss them with the prescriber."]
 ],
 "AWS-001":[
  ["ตีความผลตรวจร่วมกับประวัติการดื่มและอาการ","ประเมินความรุนแรง เลือกยาและติดตามการตอบสนอง"],
  ["Interpret test results alongside alcohol use and symptoms.","Assess severity, compare medicines and monitor response."]
 ],
 "DIAR-001":[
  ["แยกอาการที่ดูแลเบื้องต้นได้จากอาการที่ควรส่งต่อ","เปรียบเทียบทางเลือกในการดูแลและอธิบายวิธีใช้ผลิตภัณฑ์"],
  ["Distinguish self-care from referral situations.","Compare care options and explain how to use each product."]
 ],
 "AR-001":[
  ["จัดกลุ่มอาการตามความถี่ ระยะเวลา และผลต่อชีวิตประจำวัน","ทบทวนประวัติการใช้ยาและแนะนำวิธีพ่นจมูกให้เหมาะกับผู้ป่วย"],
  ["Classify symptoms by frequency, duration and impact on daily life.","Review medication use and explain nasal spray technique."]
 ],
 "DENG-001":[
  ["ทบทวนขนาดยาและติดตามการเปลี่ยนแปลงของอาการแต่ละระยะ","สังเกตสัญญาณเตือนและแนะนำการดูแลที่บ้าน"],
  ["Review doses and track symptoms across phases of illness.","Recognise warning signs and explain home care."]
 ],
 "PAIN-001":[
  ["อ่านฉลากและคำนวณปริมาณยาที่ได้รับในหนึ่งวัน","จัดลำดับความเร่งด่วนและเปรียบเทียบความเสี่ยงของทางเลือกบรรเทาปวด"],
  ["Read labels and calculate total intake in a day.","Prioritise urgent issues and compare the risks of pain relief options."]
 ],
 "UTI-001":[
  ["แยกตำแหน่งการติดเชื้อจากอาการและประเมินความเร่งด่วน","เทียบทางเลือกของยากับประวัติแพ้ยาและยาที่ใช้อยู่"],
  ["Use symptoms to locate the infection and assess urgency.","Compare options against allergy history and current medicines."]
 ],
 "SMK-001":[
  ["ประเมินระดับการติดนิโคตินและวางแผนเลิกบุหรี่","แนะนำการใช้ยาและรับมือกับอาการระหว่างเลิกบุหรี่"],
  ["Assess nicotine dependence and plan a quit attempt.","Explain medication use and manage symptoms during quitting."]
 ],
 "GOUT-001":[
  ["แยกเป้าหมายการรักษาตอนกำเริบกับระยะยาว","ประเมินผลตรวจและยาที่ใช้ร่วมกันก่อนวางแผนรักษา"],
  ["Distinguish flare management from long-term treatment goals.","Review test results and other medicines when planning care."]
 ],
 "PREG-001":[
  ["ทบทวนยาเดิมและการควบคุมความดันเมื่อตั้งครรภ์","ประเมินอาการและพิจารณาการป้องกันภาวะแทรกซ้อน"],
  ["Review existing medicines and blood pressure control in pregnancy.","Assess symptoms and compare preventive care options."]
 ],
 "HP-001":[
  ["เลือกแผนกำจัดเชื้อและจัดเวลาใช้ยาหลายชนิด","ให้คำแนะนำเรื่องอาการข้างเคียงและวางแผนตรวจติดตาม"],
  ["Choose an eradication regimen and organise a dosing schedule.","Discuss side effects and plan follow-up testing."]
 ],
 "TB-001":[
  ["อ่านสูตรยาและคำนวณจำนวนเม็ดตามน้ำหนัก","ทบทวนยาที่ใช้ร่วมกันและประเมินอาการระหว่างรักษา"],
  ["Interpret a regimen and calculate the tablet count by weight.","Review concurrent medicines and assess symptoms during treatment."]
 ],
 "AF-001":[
  ["ประเมินความเสี่ยงโรคหลอดเลือดสมองและเปรียบเทียบทางเลือกของยา","ทบทวนขนาดยา ยาที่ใช้ร่วมกัน และวิธีจัดการเมื่อลืมยา"],
  ["Assess stroke risk and compare treatment options.","Review dosing, interactions and missed-dose instructions."]
 ],
 "HF-001":[
  ["ทบทวนรายการยาและจัดลำดับการปรับแผนรักษา","เลือกผลตรวจที่ต้องติดตามและแนะนำการใช้ยาเมื่อเจ็บป่วย"],
  ["Review the medicine list and prioritise treatment changes.","Select monitoring tests and give advice for periods of illness."]
 ]
});
function practiceGoals(id,locale){
 if(!Object.hasOwn(previewSkills,id))return null;
 return previewSkills[id][locale==='en-US'?1:0];
}
function goalPanel(goals){
 if(!Array.isArray(goals)||!goals.length)return '';
 return `<details class="q-chart" data-practice-goals><summary>${glyph('star')} ${globalThis.McsLocale?.locale==='en-US'?'Learning objectives':'เป้าหมายการฝึก'} ${glyph('chev')}</summary><ul>${goals.map(x=>`<li>${sourceText(x)}</li>`).join('')}</ul></details>`;
}
