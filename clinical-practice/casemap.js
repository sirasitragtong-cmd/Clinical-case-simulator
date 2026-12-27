// MCS practice only. Statements are drawn from the original patient profiles.
// Keep original chart values visible. Clinical review is still required.
(() => {
'use strict';
const map={
 "labels": {
  "Age": {
   "kind": "ask",
   "icon": "person",
   "name": [
    "อายุ",
    "Age"
   ],
   "ask": [
    "อายุเท่าไร",
    "How old are you?"
   ],
   "words": [
    "อายุ",
    "เกิดปีไหน",
    "age",
    "how old"
   ]
  },
  "Sex": {
   "kind": "document",
   "icon": "person",
   "name": [
    "เพศ",
    "Sex"
   ],
   "ask": [
    "ขอดูเพศในแฟ้ม",
    "May I see the sex on the chart?"
   ],
   "words": [
    "เพศอะไร",
    "เพศไหน",
    "เพศชาย",
    "เพศหญิง",
    "ดูเพศ",
    "sex",
    "gender"
   ]
  },
  "Body Weight": {
   "kind": "measure",
   "icon": "scale",
   "name": [
    "น้ำหนัก",
    "Weight"
   ],
   "ask": [
    "ขอชั่งน้ำหนัก",
    "May I check the weight?"
   ],
   "words": [
    "น้ำหนัก",
    "ชั่งน้ำหนัก",
    "หนักเท่า",
    "หนักกี่",
    "weight",
    "how heavy"
   ]
  },
  "Height": {
   "kind": "measure",
   "icon": "scale",
   "name": [
    "ส่วนสูง",
    "Height"
   ],
   "ask": [
    "ขอวัดส่วนสูง",
    "May I check the height?"
   ],
   "words": [
    "ส่วนสูง",
    "วัดส่วนสูง",
    "ความสูง",
    "ตัวสูง",
    "สูงกี่เซน",
    "สูงเท่าไร",
    "height",
    "how tall"
   ]
  },
  "Clinical Setting": {
   "kind": "document",
   "icon": "place",
   "name": [
    "แผนกที่ดูแล",
    "Care unit"
   ],
   "ask": [
    "ขอดูว่าเคสนี้อยู่แผนกไหน",
    "May I see which unit this case is in?"
   ],
   "words": [
    "แผนกไหน",
    "อยู่แผนก",
    "แผนก",
    "สถานที่",
    "หอผู้ป่วย",
    "คลินิกไหน",
    "setting",
    "which unit",
    "which clinic",
    "which ward"
   ]
  },
  "Office Blood Pressure — Previous Visit": {
   "kind": "document",
   "icon": "bp",
   "name": [
    "ความดันครั้งก่อน",
    "Previous blood pressure"
   ],
   "ask": [
    "ขอดูค่าความดันครั้งก่อน",
    "May I see the previous blood pressure?"
   ],
   "words": [
    "ความดันครั้งก่อน",
    "ค่าความดันครั้งก่อน",
    "ความดันครั้งที่แล้ว",
    "ความดันรอบก่อน",
    "ความดันนัดก่อน",
    "ความดันเดิม",
    "ความดันเก่า",
    "previous blood pressure",
    "previous bp",
    "last bp",
    "last blood pressure",
    "last visit"
   ]
  },
  "Office Blood Pressure — Current Visit": {
   "kind": "measure",
   "icon": "bp",
   "name": [
    "ความดันวันนี้",
    "Blood pressure today"
   ],
   "ask": [
    "ขอวัดความดันวันนี้",
    "May I check the blood pressure today?"
   ],
   "words": [
    "ความดัน",
    "ความดันโลหิต",
    "วัดความดัน",
    "ความดันเท่า",
    "blood pressure",
    "bp",
    "ความดันวันนี้",
    "ความดันตอนนี้",
    "วัดความดันวันนี้",
    "สัญญาณชีพ",
    "vital sign",
    "vitals"
   ]
  },
  "Heart Rate": {
   "kind": "measure",
   "icon": "heart",
   "name": [
    "ชีพจร",
    "Heart rate"
   ],
   "ask": [
    "ขอจับชีพจร",
    "May I check the heart rate?"
   ],
   "words": [
    "ชีพจร",
    "จับชีพจร",
    "หัวใจเต้น",
    "อัตราการเต้น",
    "เต้นเร็ว",
    "pulse",
    "heart rate",
    "heartbeat",
    "สัญญาณชีพ",
    "vital sign",
    "vitals"
   ]
  },
  "Past Medical History": {
   "kind": "ask",
   "icon": "history",
   "name": [
    "โรคประจำตัว",
    "Long-term conditions"
   ],
   "ask": [
    "มีโรคประจำตัวอะไรไหม",
    "Do you have any long-term conditions?"
   ],
   "words": [
    "โรคประจำตัว",
    "ประวัติโรค",
    "ประวัติเจ็บป่วย",
    "ประวัติการเจ็บป่วย",
    "เคยป่วย",
    "เคยเป็นอะไร",
    "เคยเป็นโรค",
    "มีโรคอะไร",
    "เป็นโรคอะไร",
    "โรคความดัน",
    "เป็นความดัน",
    "ความดันสูงไหม",
    "เบาหวาน",
    "เป็นเบาหวาน",
    "โรคเบาหวาน",
    "โรคไต",
    "โรคหัวใจ",
    "โรคตับ",
    "โรคกระเพาะ",
    "แผลในกระเพาะ",
    "medical condition",
    "long-term condition",
    "medical history",
    "past history",
    "underlying",
    "chronic disease",
    "diabetes",
    "hypertension",
    "high blood pressure",
    "kidney disease",
    "heart disease",
    "liver disease",
    "stomach ulcer",
    "peptic ulcer"
   ]
  },
  "Diabetes Mellitus": {
   "kind": "ask",
   "icon": "history",
   "name": [
    "เบาหวาน",
    "Diabetes"
   ],
   "ask": [
    "เป็นเบาหวานไหม",
    "Do you have diabetes?"
   ],
   "words": [
    "เบาหวาน",
    "เป็นเบาหวาน",
    "โรคเบาหวาน",
    "น้ำตาลสูง",
    "diabetes"
   ]
  },
  "Serum Creatinine": {
   "kind": "document",
   "icon": "kidney",
   "name": [
    "ค่าไต Creatinine",
    "Creatinine"
   ],
   "ask": [
    "ขอดูค่าไต Creatinine",
    "May I see the creatinine result?"
   ],
   "words": [
    "creatinine",
    "ครีเอตินิน",
    "ครีเอทินิน",
    "คริเอตินิน",
    "ครีอะตินิน",
    "ค่าไต",
    "การทำงานของไต",
    "ไตทำงาน",
    "ผลไต",
    "ไตเป็นยังไง",
    "ไตเป็นอย่างไร",
    "kidney function",
    "renal function",
    "ผลเลือด",
    "ผลตรวจเลือด",
    "ผลแล็บ",
    "ผลแลป",
    "ผลแลบ",
    "ค่าแล็บ",
    "blood test",
    "lab result"
   ]
  },
  "eGFR": {
   "kind": "document",
   "icon": "kidney",
   "name": [
    "ค่าไต eGFR",
    "eGFR"
   ],
   "ask": [
    "ขอดูค่าไต eGFR",
    "May I see the eGFR result?"
   ],
   "words": [
    "egfr",
    "gfr",
    "อัตราการกรอง",
    "ค่าไต",
    "การทำงานของไต",
    "ไตทำงาน",
    "ผลไต",
    "ไตเป็นยังไง",
    "ไตเป็นอย่างไร",
    "kidney function",
    "renal function",
    "ผลเลือด",
    "ผลตรวจเลือด",
    "ผลแล็บ",
    "ผลแลป",
    "ผลแลบ",
    "ค่าแล็บ",
    "blood test",
    "lab result"
   ]
  },
  "Current Urine Albumin-to-Creatinine Ratio": {
   "kind": "document",
   "icon": "urine",
   "name": [
    "UACR ล่าสุด",
    "Latest UACR"
   ],
   "ask": [
    "ขอดูผล UACR ล่าสุด",
    "May I see the latest UACR?"
   ],
   "words": [
    "uacr",
    "uacr ล่าสุด",
    "latest uacr",
    "อัลบูมินในปัสสาวะ",
    "โปรตีนในปัสสาวะ",
    "โปรตีนรั่ว",
    "ไข่ขาวในปัสสาวะ",
    "ไข่ขาวรั่ว",
    "ตรวจปัสสาวะ",
    "ตรวจปัสสาวะเป็นยังไง",
    "ผลปัสสาวะ",
    "ผลปัสสาวะเป็นยังไง",
    "albuminuria",
    "urine test"
   ]
  },
  "Previous UACR — 4 Months Ago": {
   "kind": "document",
   "icon": "urine",
   "name": [
    "UACR 4 เดือนก่อน",
    "UACR 4 months ago"
   ],
   "ask": [
    "ขอดูผล UACR เมื่อ 4 เดือนก่อน",
    "May I see the UACR from 4 months ago?"
   ],
   "words": [
    "uacr",
    "uacr เมื่อ",
    "uacr ครั้งก่อน",
    "uacr เดิม",
    "uacr 4 เดือนก่อน",
    "4 เดือนก่อน",
    "previous uacr",
    "uacr from 4 months ago",
    "4 months ago",
    "อัลบูมินในปัสสาวะ",
    "โปรตีนในปัสสาวะ",
    "โปรตีนรั่ว",
    "ไข่ขาวในปัสสาวะ",
    "ไข่ขาวรั่ว",
    "ตรวจปัสสาวะ",
    "ตรวจปัสสาวะเป็นยังไง",
    "ผลปัสสาวะ",
    "ผลปัสสาวะเป็นยังไง",
    "albuminuria",
    "urine test"
   ]
  },
  "Serum Potassium": {
   "kind": "document",
   "icon": "blood",
   "name": [
    "โพแทสเซียม",
    "Potassium"
   ],
   "ask": [
    "ขอดูค่าโพแทสเซียม",
    "May I see the potassium result?"
   ],
   "words": [
    "โพแทสเซียม",
    "โปแตสเซียม",
    "โปแทสเซียม",
    "โพแตสเซียม",
    "potassium",
    "เกลือแร่",
    "อิเล็กโทรไลต์",
    "electrolyte",
    "ผลเลือด",
    "ผลตรวจเลือด",
    "ผลแล็บ",
    "ผลแลป",
    "ผลแลบ",
    "ค่าแล็บ",
    "blood test",
    "lab result"
   ]
  },
  "Serum Sodium": {
   "kind": "document",
   "icon": "blood",
   "name": [
    "โซเดียมในเลือด",
    "Sodium"
   ],
   "ask": [
    "ขอดูค่าโซเดียมในเลือด",
    "May I see the sodium result?"
   ],
   "words": [
    "โซเดียม",
    "ค่าโซเดียม",
    "โซเดียมในเลือด",
    "sodium",
    "เกลือแร่",
    "อิเล็กโทรไลต์",
    "electrolyte",
    "ผลเลือด",
    "ผลตรวจเลือด",
    "ผลแล็บ",
    "ผลแลป",
    "ผลแลบ",
    "ค่าแล็บ",
    "blood test",
    "lab result"
   ]
  },
  "Current Antihypertensive Medication": {
   "kind": "ask",
   "icon": "pill",
   "name": [
    "ยาความดัน",
    "Blood pressure medicine"
   ],
   "ask": [
    "ตอนนี้กินยาความดันอยู่ไหม",
    "Do you take any blood pressure medicine now?"
   ],
   "words": [
    "กินยาความดัน",
    "ยาความดัน",
    "ยาลดความดัน",
    "blood pressure medicine",
    "bp medicine",
    "กินยาอะไร",
    "กินยาไร",
    "กินยาอยู่",
    "กินยาตัวไหน",
    "กินยาไหม",
    "กินยาประจำ",
    "มียาประจำ",
    "ยาที่กิน",
    "ยาที่ใช้",
    "ยาประจำ",
    "ยากินประจำ",
    "ยาเดิม",
    "ใช้ยาอะไร",
    "ใช้ยาอยู่",
    "ใช้ยาไหม",
    "ทานยาอะไร",
    "ทานยาอยู่",
    "มียาอะไร",
    "ยาอะไรอยู่",
    "ยาอะไรบ้าง",
    "มียากิน",
    "ยาชื่ออะไร",
    "วันละกี่เม็ด",
    "ครั้งละกี่เม็ด",
    "กี่เม็ด",
    "กินยาวันละ",
    "กินยาครั้งละ",
    "ยาละลายลิ่มเลือด",
    "ยากันเลือดแข็ง",
    "ยาต้านการแข็งตัว",
    "current medication",
    "current medicine",
    "medication",
    "medicine",
    "taking any drug",
    "blood thinner",
    "anticoagulant"
   ]
  },
  "Smoking Status": {
   "kind": "ask",
   "icon": "life",
   "name": [
    "สูบบุหรี่",
    "Smoking"
   ],
   "ask": [
    "สูบบุหรี่ไหม",
    "Do you smoke?"
   ],
   "words": [
    "บุหรี่",
    "สูบ",
    "สูบบุหรี่",
    "smoke",
    "smoking",
    "cigarette"
   ]
  },
  "Dietary History": {
   "kind": "ask",
   "icon": "food",
   "name": [
    "อาหารที่กิน",
    "Usual diet"
   ],
   "ask": [
    "ปกติกินอาหารแบบไหน",
    "What do you usually eat?"
   ],
   "words": [
    "อาหาร",
    "กินอาหาร",
    "กินเค็ม",
    "ของเค็ม",
    "อาหารเค็ม",
    "รสจัด",
    "กินอะไร",
    "diet",
    "food",
    "salt",
    "usually eat"
   ]
  },
  "Symptoms Suggestive of Acute Target Organ Damage": {
   "kind": "ask",
   "icon": "symptom",
   "name": [
    "อาการอันตรายเฉียบพลัน",
    "Emergency symptoms"
   ],
   "ask": [
    "มีเจ็บหน้าอก หอบเหนื่อย หรือแขนขาอ่อนแรงไหม",
    "Any chest pain, shortness of breath or weakness in your arms or legs?"
   ],
   "words": [
    "เจ็บหน้าอก",
    "แน่นหน้าอก",
    "เจ็บอก",
    "หอบ",
    "เหนื่อย",
    "หายใจลำบาก",
    "หายใจไม่ออก",
    "อ่อนแรง",
    "แขนขาอ่อนแรง",
    "อาการผิดปกติ",
    "chest pain",
    "shortness of breath",
    "weakness",
    "อาการ",
    "มีอาการ",
    "มีอาการอะไร",
    "อาการเป็นยังไง",
    "อาการเป็นอย่างไร",
    "symptom",
    "symptoms"
   ]
  },
  "Diabetes Duration": {
   "kind": "ask",
   "icon": "time",
   "name": [
    "ระยะเวลาที่เป็นเบาหวาน",
    "Diabetes duration"
   ],
   "ask": [
    "เป็นเบาหวานมากี่ปีแล้ว",
    "How long have you had diabetes?"
   ],
   "words": [
    "เป็นเบาหวานมา",
    "เบาหวานมากี่ปี",
    "เบาหวานกี่ปี",
    "had diabetes",
    "โรคประจำตัว",
    "ประวัติโรค",
    "ประวัติเจ็บป่วย",
    "ประวัติการเจ็บป่วย",
    "เคยป่วย",
    "เคยเป็นอะไร",
    "เคยเป็นโรค",
    "มีโรคอะไร",
    "เป็นโรคอะไร",
    "โรคความดัน",
    "เป็นความดัน",
    "ความดันสูงไหม",
    "เบาหวาน",
    "เป็นเบาหวาน",
    "โรคเบาหวาน",
    "โรคไต",
    "โรคหัวใจ",
    "โรคตับ",
    "โรคกระเพาะ",
    "แผลในกระเพาะ",
    "medical condition",
    "long-term condition",
    "medical history",
    "past history",
    "underlying",
    "chronic disease",
    "diabetes",
    "hypertension",
    "high blood pressure",
    "kidney disease",
    "heart disease",
    "liver disease",
    "stomach ulcer",
    "peptic ulcer",
    "เป็นมานาน",
    "เป็นมานานแค่ไหน",
    "เป็นมานานเท่าไร",
    "เป็นมากี่วัน",
    "เป็นมากี่เดือน",
    "เป็นมากี่",
    "เป็นมาตั้งแต่",
    "กี่วันแล้ว",
    "นานแค่ไหน",
    "นานหรือยัง",
    "มานานเท่าไร",
    "มากี่ชั่วโมง",
    "มากี่วัน",
    "มากี่สัปดาห์",
    "มากี่อาทิตย์",
    "มากี่เดือน",
    "มากี่ปี",
    "ตั้งแต่เมื่อ",
    "เริ่มเมื่อ",
    "เริ่มตั้งแต่",
    "เริ่มเป็น",
    "เริ่มมีอาการ",
    "how long",
    "since when",
    "when did it start"
   ]
  },
  "Blood Pressure": {
   "kind": "measure",
   "icon": "bp",
   "name": [
    "ความดัน",
    "Blood pressure"
   ],
   "ask": [
    "ขอวัดความดัน",
    "May I check the blood pressure?"
   ],
   "words": [
    "ความดัน",
    "ความดันโลหิต",
    "วัดความดัน",
    "ความดันเท่า",
    "blood pressure",
    "bp",
    "สัญญาณชีพ",
    "vital sign",
    "vitals"
   ]
  },
  "HbA1c": {
   "kind": "document",
   "icon": "blood",
   "name": [
    "น้ำตาลสะสม HbA1c",
    "HbA1c"
   ],
   "ask": [
    "ขอดูค่าน้ำตาลสะสม HbA1c",
    "May I see the HbA1c result?"
   ],
   "words": [
    "hba1c",
    "a1c",
    "น้ำตาลสะสม",
    "ค่าน้ำตาลสะสม",
    "ระดับน้ำตาล",
    "ค่าน้ำตาล",
    "น้ำตาลในเลือด",
    "น้ำตาลเท่า",
    "ผลน้ำตาล",
    "คุมน้ำตาล",
    "คุมเบาหวาน",
    "เบาหวานคุมได้",
    "blood sugar",
    "glucose",
    "diabetes control",
    "ผลเลือด",
    "ผลตรวจเลือด",
    "ผลแล็บ",
    "ผลแลป",
    "ผลแลบ",
    "ค่าแล็บ",
    "blood test",
    "lab result"
   ]
  },
  "Fasting Plasma Glucose — Previous Visit": {
   "kind": "document",
   "icon": "blood",
   "name": [
    "น้ำตาลหลังอดอาหารครั้งก่อน",
    "Previous fasting glucose"
   ],
   "ask": [
    "ขอดูค่าน้ำตาลหลังอดอาหารครั้งก่อน",
    "May I see the previous fasting glucose?"
   ],
   "words": [
    "น้ำตาลหลังอดอาหาร",
    "ค่าน้ำตาลหลังอดอาหาร",
    "น้ำตาลอดอาหาร",
    "น้ำตาลครั้งก่อน",
    "ค่าน้ำตาลครั้งก่อน",
    "fpg",
    "fbs",
    "fasting glucose",
    "ระดับน้ำตาล",
    "ค่าน้ำตาล",
    "น้ำตาลในเลือด",
    "น้ำตาลเท่า",
    "ผลน้ำตาล",
    "คุมน้ำตาล",
    "คุมเบาหวาน",
    "เบาหวานคุมได้",
    "blood sugar",
    "glucose",
    "diabetes control",
    "ผลเลือด",
    "ผลตรวจเลือด",
    "ผลแล็บ",
    "ผลแลป",
    "ผลแลบ",
    "ค่าแล็บ",
    "blood test",
    "lab result"
   ]
  },
  "Urine Albumin Concentration": {
   "kind": "document",
   "icon": "urine",
   "name": [
    "อัลบูมินในปัสสาวะ",
    "Urine albumin"
   ],
   "ask": [
    "ขอดูค่าอัลบูมินในปัสสาวะ",
    "May I see the urine albumin result?"
   ],
   "words": [
    "urine albumin",
    "อัลบูมินในปัสสาวะ",
    "โปรตีนในปัสสาวะ",
    "โปรตีนรั่ว",
    "ไข่ขาวในปัสสาวะ",
    "ไข่ขาวรั่ว",
    "ตรวจปัสสาวะ",
    "ตรวจปัสสาวะเป็นยังไง",
    "ผลปัสสาวะ",
    "ผลปัสสาวะเป็นยังไง",
    "albuminuria",
    "urine test"
   ]
  },
  "Urine Creatinine Concentration": {
   "kind": "document",
   "icon": "urine",
   "name": [
    "Creatinine ในปัสสาวะ",
    "Urine creatinine"
   ],
   "ask": [
    "ขอดูค่า Creatinine ในปัสสาวะ",
    "May I see the urine creatinine result?"
   ],
   "words": [
    "creatinine ในปัสสาวะ",
    "ครีเอตินินในปัสสาวะ",
    "ครีเอทินินในปัสสาวะ",
    "ตรวจปัสสาวะ",
    "ผลปัสสาวะ",
    "urine creatinine",
    "urine test"
   ]
  },
  "Current Diabetes Medication 1": {
   "kind": "ask",
   "icon": "pill",
   "name": [
    "ยาเบาหวานตัวที่ 1",
    "Diabetes medicine 1"
   ],
   "ask": [
    "ตอนนี้กินยาเบาหวานอะไรอยู่",
    "Which diabetes medicine do you take now?"
   ],
   "words": [
    "metformin",
    "เมทฟอร์มิน",
    "กินยาเบาหวาน",
    "ยาเบาหวาน",
    "ยาลดน้ำตาล",
    "อินซูลิน",
    "diabetes medicine",
    "insulin",
    "กินยาอะไร",
    "กินยาไร",
    "กินยาอยู่",
    "กินยาตัวไหน",
    "กินยาไหม",
    "กินยาประจำ",
    "มียาประจำ",
    "ยาที่กิน",
    "ยาที่ใช้",
    "ยาประจำ",
    "ยากินประจำ",
    "ยาเดิม",
    "ใช้ยาอะไร",
    "ใช้ยาอยู่",
    "ใช้ยาไหม",
    "ทานยาอะไร",
    "ทานยาอยู่",
    "มียาอะไร",
    "ยาอะไรอยู่",
    "ยาอะไรบ้าง",
    "มียากิน",
    "ยาชื่ออะไร",
    "วันละกี่เม็ด",
    "ครั้งละกี่เม็ด",
    "กี่เม็ด",
    "กินยาวันละ",
    "กินยาครั้งละ",
    "ยาละลายลิ่มเลือด",
    "ยากันเลือดแข็ง",
    "ยาต้านการแข็งตัว",
    "current medication",
    "current medicine",
    "medication",
    "medicine",
    "taking any drug",
    "blood thinner",
    "anticoagulant"
   ]
  },
  "Current Diabetes Medication 2": {
   "kind": "ask",
   "icon": "pill",
   "name": [
    "ยาเบาหวานตัวที่ 2",
    "Diabetes medicine 2"
   ],
   "ask": [
    "มียาเบาหวานอีกตัวไหม",
    "Do you take a second diabetes medicine?"
   ],
   "words": [
    "ยาเบาหวานอีกตัว",
    "ยาเบาหวานตัวที่ 2",
    "ยาเบาหวานตัวอื่น",
    "second diabetes medicine",
    "glipizide",
    "กินยาเบาหวาน",
    "ยาเบาหวาน",
    "ยาลดน้ำตาล",
    "อินซูลิน",
    "diabetes medicine",
    "insulin",
    "กินยาอะไร",
    "กินยาไร",
    "กินยาอยู่",
    "กินยาตัวไหน",
    "กินยาไหม",
    "กินยาประจำ",
    "มียาประจำ",
    "ยาที่กิน",
    "ยาที่ใช้",
    "ยาประจำ",
    "ยากินประจำ",
    "ยาเดิม",
    "ใช้ยาอะไร",
    "ใช้ยาอยู่",
    "ใช้ยาไหม",
    "ทานยาอะไร",
    "ทานยาอยู่",
    "มียาอะไร",
    "ยาอะไรอยู่",
    "ยาอะไรบ้าง",
    "มียากิน",
    "ยาชื่ออะไร",
    "วันละกี่เม็ด",
    "ครั้งละกี่เม็ด",
    "กี่เม็ด",
    "กินยาวันละ",
    "กินยาครั้งละ",
    "ยาละลายลิ่มเลือด",
    "ยากันเลือดแข็ง",
    "ยาต้านการแข็งตัว",
    "current medication",
    "current medicine",
    "medication",
    "medicine",
    "taking any drug",
    "blood thinner",
    "anticoagulant"
   ]
  },
  "Current Lipid-Lowering Medication": {
   "kind": "ask",
   "icon": "pill",
   "name": [
    "ยาลดไขมัน",
    "Cholesterol medicine"
   ],
   "ask": [
    "กินยาลดไขมันอยู่ไหม",
    "Do you take a cholesterol medicine?"
   ],
   "words": [
    "atorvastatin",
    "กินยาลดไขมัน",
    "กินยาไขมัน",
    "ยาลดไขมัน",
    "ยาไขมัน",
    "cholesterol medicine",
    "statin",
    "กินยาอะไร",
    "กินยาไร",
    "กินยาอยู่",
    "กินยาตัวไหน",
    "กินยาไหม",
    "กินยาประจำ",
    "มียาประจำ",
    "ยาที่กิน",
    "ยาที่ใช้",
    "ยาประจำ",
    "ยากินประจำ",
    "ยาเดิม",
    "ใช้ยาอะไร",
    "ใช้ยาอยู่",
    "ใช้ยาไหม",
    "ทานยาอะไร",
    "ทานยาอยู่",
    "มียาอะไร",
    "ยาอะไรอยู่",
    "ยาอะไรบ้าง",
    "มียากิน",
    "ยาชื่ออะไร",
    "วันละกี่เม็ด",
    "ครั้งละกี่เม็ด",
    "กี่เม็ด",
    "กินยาวันละ",
    "กินยาครั้งละ",
    "ยาละลายลิ่มเลือด",
    "ยากันเลือดแข็ง",
    "ยาต้านการแข็งตัว",
    "current medication",
    "current medicine",
    "medication",
    "medicine",
    "taking any drug",
    "blood thinner",
    "anticoagulant"
   ]
  },
  "Previous Diabetic Ketoacidosis": {
   "kind": "ask",
   "icon": "history",
   "name": [
    "ประวัติ DKA",
    "Past DKA"
   ],
   "ask": [
    "เคยมีภาวะเลือดเป็นกรดจากเบาหวาน (DKA) ไหม",
    "Have you ever had diabetic ketoacidosis (DKA)?"
   ],
   "words": [
    "เลือดเป็นกรด",
    "ภาวะเลือดเป็นกรด",
    "dka",
    "ketoacidosis"
   ]
  },
  "Meal Pattern": {
   "kind": "ask",
   "icon": "food",
   "name": [
    "เวลากินอาหาร",
    "Meal times"
   ],
   "ask": [
    "ปกติกินอาหารเป็นเวลาไหม",
    "Do you eat at regular times?"
   ],
   "words": [
    "กินอาหารเป็นเวลา",
    "กินข้าวเป็นเวลา",
    "กินอาหารตรงเวลา",
    "กินข้าวตรงเวลา",
    "ข้ามมื้อ",
    "มื้ออาหาร",
    "กินอาหาร",
    "กินข้าว",
    "อดข้าว",
    "อดอาหาร",
    "อาหาร",
    "skip meals",
    "skip a meal",
    "meal",
    "regular times"
   ]
  },
  "Chief Complaint": {
   "kind": "ask",
   "icon": "symptom",
   "name": [
    "อาการสำคัญ",
    "Main complaint"
   ],
   "ask": [
    "วันนี้เป็นอะไรมา",
    "What brings you here today?"
   ],
   "words": [
    "อาการสำคัญ",
    "มาด้วยอาการ",
    "มาด้วยเรื่อง",
    "main complaint",
    "chief complaint",
    "what is wrong",
    "อาการ",
    "มีอาการ",
    "มีอาการอะไร",
    "อาการเป็นยังไง",
    "อาการเป็นอย่างไร",
    "symptom",
    "symptoms",
    "เป็นอะไรมา",
    "มาเรื่องอะไร",
    "มาทำอะไร",
    "มาทำไม",
    "เป็นยังไงบ้าง",
    "เป็นอย่างไรบ้าง",
    "ไม่สบาย",
    "ให้ช่วยอะไร",
    "มีอะไรให้ช่วย",
    "สวัสดี",
    "what brings you",
    "how do you feel",
    "how are you feeling",
    "how are you",
    "how can i help",
    "what happened",
    "hello"
   ]
  },
  "Symptom Duration": {
   "kind": "ask",
   "icon": "time",
   "name": [
    "ระยะเวลาที่เป็น",
    "Symptom duration"
   ],
   "ask": [
    "เป็นมานานแค่ไหนแล้ว",
    "How long have you had this?"
   ],
   "words": [
    "เป็นมานาน",
    "เป็นมานานแค่ไหน",
    "เป็นมานานเท่าไร",
    "เป็นมากี่วัน",
    "เป็นมากี่เดือน",
    "เป็นมากี่",
    "เป็นมาตั้งแต่",
    "กี่วันแล้ว",
    "นานแค่ไหน",
    "นานหรือยัง",
    "มานานเท่าไร",
    "มากี่ชั่วโมง",
    "มากี่วัน",
    "มากี่สัปดาห์",
    "มากี่อาทิตย์",
    "มากี่เดือน",
    "มากี่ปี",
    "ตั้งแต่เมื่อ",
    "เริ่มเมื่อ",
    "เริ่มตั้งแต่",
    "เริ่มเป็น",
    "เริ่มมีอาการ",
    "how long",
    "since when",
    "when did it start"
   ]
  },
  "Daytime Symptoms": {
   "kind": "ask",
   "icon": "symptom",
   "name": [
    "อาการกลางวัน",
    "Daytime symptoms"
   ],
   "ask": [
    "กลางวันมีอาการบ่อยแค่ไหน",
    "How often do you have symptoms in the day?"
   ],
   "words": [
    "กลางวัน",
    "อาการกลางวัน",
    "กลางวันมีอาการ",
    "daytime",
    "in the day",
    "บ่อยแค่ไหน",
    "เป็นบ่อย",
    "บ่อยไหม",
    "กี่วันต่อสัปดาห์",
    "สัปดาห์ละกี่",
    "อาทิตย์ละกี่",
    "ถี่แค่ไหน",
    "how often",
    "how many days a week"
   ]
  },
  "Night-time Awakening": {
   "kind": "ask",
   "icon": "symptom",
   "name": [
    "ตื่นกลางคืน",
    "Waking at night"
   ],
   "ask": [
    "มีตื่นกลางดึกเพราะอาการไหม",
    "Do your symptoms wake you at night?"
   ],
   "words": [
    "กลางคืน",
    "กลางดึก",
    "ตื่นกลาง",
    "ตื่นตอนดึก",
    "นอนหลับ",
    "หลับไหม",
    "นอนไม่หลับ",
    "at night",
    "wake you",
    "sleep",
    "insomnia"
   ]
  },
  "Activity Limitation": {
   "kind": "ask",
   "icon": "life",
   "name": [
    "กิจกรรมที่ต้องเลี่ยง",
    "Activity limits"
   ],
   "ask": [
    "อาการทำให้ต้องเลี่ยงกิจกรรมอะไรไหม",
    "Do your symptoms stop you from doing anything?"
   ],
   "words": [
    "เลี่ยงกิจกรรม",
    "ออกกำลังกาย",
    "กิจกรรม",
    "ชีวิตประจำวัน",
    "activity",
    "activities",
    "exercise",
    "stop you"
   ]
  },
  "Known Triggers": {
   "kind": "ask",
   "icon": "symptom",
   "name": [
    "สิ่งกระตุ้น",
    "Triggers"
   ],
   "ask": [
    "อะไรทำให้อาการกำเริบ",
    "What sets off your symptoms?"
   ],
   "words": [
    "สิ่งกระตุ้น",
    "ตัวกระตุ้น",
    "กระตุ้น",
    "กำเริบ",
    "อาการกำเริบ",
    "ทำให้อาการกำเริบ",
    "ฝุ่น",
    "แพ้ฝุ่น",
    "ทำให้เป็น",
    "trigger",
    "sets off",
    "dust"
   ]
  },
  "Respiratory Rate": {
   "kind": "measure",
   "icon": "lungs",
   "name": [
    "อัตราการหายใจ",
    "Breathing rate"
   ],
   "ask": [
    "ขอนับอัตราการหายใจ",
    "May I count the breathing rate?"
   ],
   "words": [
    "อัตราการหายใจ",
    "หายใจกี่ครั้ง",
    "หายใจเร็ว",
    "respiratory rate",
    "breathing rate",
    "สัญญาณชีพ",
    "vital sign",
    "vitals"
   ]
  },
  "SpO2": {
   "kind": "measure",
   "icon": "lungs",
   "name": [
    "ออกซิเจนปลายนิ้ว",
    "Oxygen level"
   ],
   "ask": [
    "ขอวัดออกซิเจนปลายนิ้ว",
    "May I check the oxygen level?"
   ],
   "words": [
    "ออกซิเจน",
    "ออกซิเจนปลายนิ้ว",
    "ออกซิเจนในเลือด",
    "วัดออกซิเจน",
    "spo2",
    "o2 sat",
    "oxygen level",
    "oxygen",
    "สัญญาณชีพ",
    "vital sign",
    "vitals"
   ]
  },
  "Body Temperature": {
   "kind": "measure",
   "icon": "thermo",
   "name": [
    "อุณหภูมิ",
    "Temperature"
   ],
   "ask": [
    "ขอวัดไข้",
    "May I check the temperature?"
   ],
   "words": [
    "มีไข้",
    "เป็นไข้",
    "วัดไข้",
    "ไข้ไหม",
    "ไข้สูง",
    "ไข้กี่",
    "ไข้เท่า",
    "ไข้ขึ้น",
    "ตัวร้อน",
    "อุณหภูมิ",
    "temperature",
    "fever",
    "สัญญาณชีพ",
    "vital sign",
    "vitals"
   ]
  },
  "Smoking History": {
   "kind": "ask",
   "icon": "life",
   "name": [
    "ประวัติสูบบุหรี่",
    "Smoking history"
   ],
   "ask": [
    "สูบบุหรี่ไหม สูบมานานแค่ไหน",
    "Do you smoke? For how long?"
   ],
   "words": [
    "บุหรี่",
    "สูบ",
    "สูบบุหรี่",
    "smoke",
    "smoking",
    "cigarette",
    "กี่มวน",
    "วันละกี่มวน",
    "สูบวันละ",
    "สูบมานาน",
    "สูบมากี่ปี"
   ]
  },
  "Current Medication": {
   "kind": "ask",
   "icon": "pill",
   "name": [
    "ยาที่ใช้อยู่",
    "Current medicines"
   ],
   "ask": [
    "ตอนนี้กินยาอะไรอยู่บ้าง",
    "What medicines are you taking?"
   ],
   "words": [
    "ยาคุม",
    "กินยาคุม",
    "ยาคุมกำเนิด",
    "birth control",
    "กินยาอะไร",
    "กินยาไร",
    "กินยาอยู่",
    "กินยาตัวไหน",
    "กินยาไหม",
    "กินยาประจำ",
    "มียาประจำ",
    "ยาที่กิน",
    "ยาที่ใช้",
    "ยาประจำ",
    "ยากินประจำ",
    "ยาเดิม",
    "ใช้ยาอะไร",
    "ใช้ยาอยู่",
    "ใช้ยาไหม",
    "ทานยาอะไร",
    "ทานยาอยู่",
    "มียาอะไร",
    "ยาอะไรอยู่",
    "ยาอะไรบ้าง",
    "มียากิน",
    "ยาชื่ออะไร",
    "วันละกี่เม็ด",
    "ครั้งละกี่เม็ด",
    "กี่เม็ด",
    "กินยาวันละ",
    "กินยาครั้งละ",
    "ยาละลายลิ่มเลือด",
    "ยากันเลือดแข็ง",
    "ยาต้านการแข็งตัว",
    "current medication",
    "current medicine",
    "medication",
    "medicine",
    "taking any drug",
    "blood thinner",
    "anticoagulant",
    "ซื้อยา",
    "ยาแก้ปวด",
    "กินยาแก้ปวด",
    "พารา",
    "พาราเซตามอล",
    "ไอบูโพรเฟน",
    "แอสไพริน",
    "paracetamol",
    "ibuprofen",
    "aspirin",
    "nsaid",
    "painkiller",
    "กินยาความดัน",
    "ยาความดัน",
    "ยาลดความดัน",
    "blood pressure medicine",
    "bp medicine",
    "กินยาเบาหวาน",
    "ยาเบาหวาน",
    "ยาลดน้ำตาล",
    "อินซูลิน",
    "diabetes medicine",
    "insulin",
    "กินยาลดไขมัน",
    "กินยาไขมัน",
    "ยาลดไขมัน",
    "ยาไขมัน",
    "cholesterol medicine",
    "statin",
    "ยาอื่น",
    "ยาตัวอื่น",
    "ยาอย่างอื่น",
    "other medicine",
    "other medication",
    "anything else"
   ]
  },
  "Current ICS-containing Therapy": {
   "kind": "ask",
   "icon": "pill",
   "name": [
    "ยาพ่นสเตียรอยด์",
    "Steroid inhaler"
   ],
   "ask": [
    "มียาพ่นสเตียรอยด์ที่ใช้อยู่ไหม",
    "Do you use a steroid inhaler?"
   ],
   "words": [
    "ยาพ่นสเตียรอยด์",
    "สเตียรอยด์",
    "ยาพ่นประจำ",
    "ยาพ่นทุกวัน",
    "พ่นยาทุกวัน",
    "ยาคุมอาการ",
    "ยาพ่นคุมอาการ",
    "steroid",
    "controller",
    "every day"
   ]
  },
  "Recent Severe Exacerbation": {
   "kind": "ask",
   "icon": "history",
   "name": [
    "กำเริบหนักใน 12 เดือน",
    "Severe flare-ups in 12 months"
   ],
   "ask": [
    "12 เดือนที่ผ่านมา เคยหอบหนักจนต้องนอนโรงพยาบาลหรือใช้ยาสเตียรอยด์ไหม",
    "In the past 12 months, did a severe attack need hospital care or steroid medicine?"
   ],
   "words": [
    "หอบหนัก",
    "กำเริบหนัก",
    "ห้องฉุกเฉิน",
    "severe attack",
    "exacerbation",
    "emergency room",
    "นอนโรงพยาบาล",
    "เข้าโรงพยาบาล",
    "นอน รพ",
    "เข้า รพ",
    "แอดมิท",
    "hospital",
    "admitted"
   ]
  },
  "Known Drug Allergy": {
   "kind": "ask",
   "icon": "allergy",
   "name": [
    "แพ้ยา",
    "Drug allergy"
   ],
   "ask": [
    "แพ้ยาอะไรไหม",
    "Any drug allergies?"
   ],
   "words": [
    "แพ้ยา",
    "แพ้อะไร",
    "เคยแพ้",
    "ประวัติแพ้",
    "ประวัติการแพ้",
    "อาการแพ้",
    "แพ้ไหม",
    "drug allergy",
    "allergy",
    "allergies",
    "allergic"
   ]
  },
  "History of Asthma": {
   "kind": "ask",
   "icon": "lungs",
   "name": [
    "ประวัติหอบหืด",
    "Asthma history"
   ],
   "ask": [
    "เคยเป็นหอบหืดไหม",
    "Have you ever had asthma?"
   ],
   "words": [
    "หอบหืด",
    "โรคหืด",
    "เป็นหืด",
    "โรคหอบ",
    "asthma"
   ]
  },
  "mMRC Dyspnea Grade": {
   "kind": "document",
   "icon": "score",
   "name": [
    "คะแนนเหนื่อย mMRC",
    "mMRC grade"
   ],
   "ask": [
    "ขอดูคะแนนเหนื่อย mMRC",
    "May I see the mMRC grade?"
   ],
   "words": [
    "mmrc",
    "คะแนนเหนื่อย",
    "ระดับความเหนื่อย",
    "เหนื่อยแค่ไหน",
    "dyspnea grade"
   ]
  },
  "Chronic Airways Assessment Test (CAAT)": {
   "kind": "document",
   "icon": "score",
   "name": [
    "คะแนน CAAT",
    "CAAT score"
   ],
   "ask": [
    "ขอดูคะแนน CAAT",
    "May I see the CAAT score?"
   ],
   "words": [
    "caat",
    "คะแนน cat",
    "คะแนนอาการ",
    "airways assessment"
   ]
  },
  "Moderate Exacerbations During Previous 12 Months": {
   "kind": "document",
   "icon": "history",
   "name": [
    "กำเริบปานกลางใน 12 เดือน",
    "Moderate flare-ups in 12 months"
   ],
   "ask": [
    "ขอดูประวัติกำเริบปานกลางใน 12 เดือนที่ผ่านมา",
    "May I see the moderate flare-ups in the past 12 months?"
   ],
   "words": [
    "กำเริบปานกลาง",
    "ประวัติกำเริบ",
    "กำเริบ",
    "moderate exacerbation",
    "moderate flare-up",
    "exacerbation"
   ]
  },
  "Severe Exacerbations During Previous 12 Months": {
   "kind": "ask",
   "icon": "history",
   "name": [
    "กำเริบหนักใน 12 เดือน",
    "Severe flare-ups in 12 months"
   ],
   "ask": [
    "12 เดือนที่ผ่านมา เคยกำเริบจนต้องนอนโรงพยาบาลไหม",
    "In the past 12 months, did a flare-up put you in hospital?"
   ],
   "words": [
    "กำเริบ",
    "กำเริบหนัก",
    "กำเริบจนต้องนอน",
    "ห้องฉุกเฉิน",
    "severe exacerbation",
    "exacerbation",
    "flare-up",
    "emergency room",
    "นอนโรงพยาบาล",
    "เข้าโรงพยาบาล",
    "นอน รพ",
    "เข้า รพ",
    "แอดมิท",
    "hospital",
    "admitted"
   ]
  },
  "Blood Eosinophil Count": {
   "kind": "document",
   "icon": "blood",
   "name": [
    "Eosinophil ล่าสุด",
    "Latest eosinophils"
   ],
   "ask": [
    "ขอดูค่า Eosinophil ล่าสุด",
    "May I see the latest eosinophil count?"
   ],
   "words": [
    "eosinophil",
    "eosinophil ล่าสุด",
    "ค่า eosinophil",
    "อีโอซิโนฟิล",
    "latest eosinophil",
    "cbc",
    "ความสมบูรณ์ของเม็ดเลือด",
    "ผลเลือด",
    "ผลตรวจเลือด",
    "ผลแล็บ",
    "ผลแลป",
    "ผลแลบ",
    "ค่าแล็บ",
    "blood test",
    "lab result"
   ]
  },
  "Previous Blood Eosinophil Count": {
   "kind": "document",
   "icon": "blood",
   "name": [
    "Eosinophil ครั้งก่อน",
    "Previous eosinophils"
   ],
   "ask": [
    "ขอดูค่า Eosinophil ครั้งก่อน",
    "May I see the previous eosinophil count?"
   ],
   "words": [
    "eosinophil ครั้งก่อน",
    "ค่า eosinophil ครั้งก่อน",
    "eosinophil เดิม",
    "อีโอซิโนฟิลครั้งก่อน",
    "previous eosinophil"
   ]
  },
  "Current Respiratory Medication": {
   "kind": "ask",
   "icon": "pill",
   "name": [
    "ยาพ่นที่ใช้อยู่",
    "Current inhaler"
   ],
   "ask": [
    "ตอนนี้ใช้ยาพ่นอะไรอยู่",
    "Which inhaler do you use now?"
   ],
   "words": [
    "ยาพ่น",
    "ใช้ยาพ่น",
    "ยาสูด",
    "พ่นยา",
    "inhaler",
    "puffer",
    "salbutamol",
    "กินยาอะไร",
    "กินยาไร",
    "กินยาอยู่",
    "กินยาตัวไหน",
    "กินยาไหม",
    "กินยาประจำ",
    "มียาประจำ",
    "ยาที่กิน",
    "ยาที่ใช้",
    "ยาประจำ",
    "ยากินประจำ",
    "ยาเดิม",
    "ใช้ยาอะไร",
    "ใช้ยาอยู่",
    "ใช้ยาไหม",
    "ทานยาอะไร",
    "ทานยาอยู่",
    "มียาอะไร",
    "ยาอะไรอยู่",
    "ยาอะไรบ้าง",
    "มียากิน",
    "ยาชื่ออะไร",
    "วันละกี่เม็ด",
    "ครั้งละกี่เม็ด",
    "กี่เม็ด",
    "กินยาวันละ",
    "กินยาครั้งละ",
    "ยาละลายลิ่มเลือด",
    "ยากันเลือดแข็ง",
    "ยาต้านการแข็งตัว",
    "current medication",
    "current medicine",
    "medication",
    "medicine",
    "taking any drug",
    "blood thinner",
    "anticoagulant"
   ]
  },
  "Current Maintenance Respiratory Medication": {
   "kind": "ask",
   "icon": "pill",
   "name": [
    "ยาพ่นประจำทุกวัน",
    "Daily inhaler"
   ],
   "ask": [
    "มียาพ่นที่ต้องใช้ทุกวันไหม",
    "Do you have an inhaler to use every day?"
   ],
   "words": [
    "ยาพ่นประจำ",
    "ยาพ่นทุกวัน",
    "ยาพ่นที่ต้องใช้",
    "พ่นยาทุกวัน",
    "พ่นทุกวัน",
    "ยาคุมอาการ",
    "ยาพ่นคุมอาการ",
    "maintenance inhaler",
    "daily inhaler",
    "every day",
    "controller"
   ]
  },
  "Other Medication": {
   "kind": "ask",
   "icon": "pill",
   "name": [
    "ยาอื่นที่กินอยู่",
    "Other medicines"
   ],
   "ask": [
    "มียาอื่นที่กินอยู่ไหม",
    "Do you take any other medicines?"
   ],
   "words": [
    "กินยาอะไร",
    "กินยาไร",
    "กินยาอยู่",
    "กินยาตัวไหน",
    "กินยาไหม",
    "กินยาประจำ",
    "มียาประจำ",
    "ยาที่กิน",
    "ยาที่ใช้",
    "ยาประจำ",
    "ยากินประจำ",
    "ยาเดิม",
    "ใช้ยาอะไร",
    "ใช้ยาอยู่",
    "ใช้ยาไหม",
    "ทานยาอะไร",
    "ทานยาอยู่",
    "มียาอะไร",
    "ยาอะไรอยู่",
    "ยาอะไรบ้าง",
    "มียากิน",
    "ยาชื่ออะไร",
    "วันละกี่เม็ด",
    "ครั้งละกี่เม็ด",
    "กี่เม็ด",
    "กินยาวันละ",
    "กินยาครั้งละ",
    "ยาละลายลิ่มเลือด",
    "ยากันเลือดแข็ง",
    "ยาต้านการแข็งตัว",
    "current medication",
    "current medicine",
    "medication",
    "medicine",
    "taking any drug",
    "blood thinner",
    "anticoagulant",
    "ซื้อยา",
    "ยาแก้ปวด",
    "กินยาแก้ปวด",
    "พารา",
    "พาราเซตามอล",
    "ไอบูโพรเฟน",
    "แอสไพริน",
    "paracetamol",
    "ibuprofen",
    "aspirin",
    "nsaid",
    "painkiller",
    "กินยาความดัน",
    "ยาความดัน",
    "ยาลดความดัน",
    "blood pressure medicine",
    "bp medicine",
    "กินยาเบาหวาน",
    "ยาเบาหวาน",
    "ยาลดน้ำตาล",
    "อินซูลิน",
    "diabetes medicine",
    "insulin",
    "กินยาลดไขมัน",
    "กินยาไขมัน",
    "ยาลดไขมัน",
    "ยาไขมัน",
    "cholesterol medicine",
    "statin",
    "ยาอื่น",
    "ยาตัวอื่น",
    "ยาอย่างอื่น",
    "other medicine",
    "other medication",
    "anything else"
   ]
  },
  "Home Oxygen Therapy": {
   "kind": "ask",
   "icon": "lungs",
   "name": [
    "ออกซิเจนที่บ้าน",
    "Home oxygen"
   ],
   "ask": [
    "ใช้ออกซิเจนที่บ้านไหม",
    "Do you use oxygen at home?"
   ],
   "words": [
    "ออกซิเจนที่บ้าน",
    "ใช้ออกซิเจน",
    "ดมออกซิเจน",
    "ถังออกซิเจน",
    "oxygen at home",
    "home oxygen"
   ]
  },
  "Affected Area": {
   "kind": "ask",
   "icon": "symptom",
   "name": [
    "บริเวณที่เป็น",
    "Affected area"
   ],
   "ask": [
    "เป็นตรงไหน",
    "Where is it?"
   ],
   "words": [
    "เป็นตรงไหน",
    "ตรงไหน",
    "ปวดตรงไหน",
    "เจ็บตรงไหน",
    "บวมตรงไหน",
    "แดงตรงไหน",
    "เป็นที่ไหน",
    "ที่ไหน",
    "บริเวณไหน",
    "ข้างไหน",
    "จุดไหน",
    "where is",
    "where does",
    "where does it hurt",
    "which side",
    "which leg"
   ]
  },
  "Lesion Size": {
   "kind": "measure",
   "icon": "symptom",
   "name": [
    "ขนาดรอยโรค",
    "Lesion size"
   ],
   "ask": [
    "ขอวัดขนาดรอยโรค",
    "May I measure the lesion?"
   ],
   "words": [
    "ขนาดรอย",
    "ขนาดรอยโรค",
    "ขนาดแผล",
    "รอยโรค",
    "กว้างเท่า",
    "กี่เซน",
    "how big",
    "lesion"
   ]
  },
  "Physical Examination": {
   "kind": "measure",
   "icon": "symptom",
   "name": [
    "ตรวจร่างกาย",
    "Physical exam"
   ],
   "ask": [
    "ขอตรวจดูบริเวณที่เป็น",
    "May I examine the area?"
   ],
   "words": [
    "ตรวจร่างกาย",
    "ตรวจดูบริเวณ",
    "ขอตรวจดู",
    "ขอดูขา",
    "ขอดูแผล",
    "ขอดูผิว",
    "ดูบริเวณ",
    "physical exam",
    "examine"
   ]
  },
  "Purulent Discharge": {
   "kind": "measure",
   "icon": "symptom",
   "name": [
    "หนองไหล",
    "Pus"
   ],
   "ask": [
    "ขอดูว่ามีหนองไหม",
    "May I check for pus?"
   ],
   "words": [
    "หนอง",
    "มีหนอง",
    "pus",
    "discharge"
   ]
  },
  "Fluctuance": {
   "kind": "measure",
   "icon": "symptom",
   "name": [
    "ก้อนหยุ่น",
    "Soft lump"
   ],
   "ask": [
    "ขอคลำดูว่ามีก้อนหยุ่นไหม",
    "May I feel for a soft lump?"
   ],
   "words": [
    "ก้อนหยุ่น",
    "มีก้อน",
    "หยุ่น",
    "คลำ",
    "ฝี",
    "fluctuance",
    "abscess",
    "soft lump"
   ]
  },
  "Bullae, Skin Necrosis or Crepitus": {
   "kind": "measure",
   "icon": "symptom",
   "name": [
    "ตุ่มน้ำ เนื้อตาย กรอบแกรบ",
    "Blisters, dead skin or crackling"
   ],
   "ask": [
    "ขอตรวจว่ามีตุ่มน้ำ เนื้อตาย หรือคลำแล้วกรอบแกรบไหม",
    "May I check for blisters, dead skin or a crackling feel?"
   ],
   "words": [
    "ตุ่มน้ำ",
    "ถุงน้ำ",
    "ตุ่มพอง",
    "เนื้อตาย",
    "เนื้อเน่า",
    "กรอบแกรบ",
    "blister",
    "bullae",
    "necrosis",
    "dead skin",
    "crepitus"
   ]
  },
  "Pain Score": {
   "kind": "measure",
   "icon": "score",
   "name": [
    "คะแนนปวด",
    "Pain score"
   ],
   "ask": [
    "ขอประเมินความปวด เต็ม 10 ให้กี่คะแนน",
    "May I check the pain score out of 10?"
   ],
   "words": [
    "คะแนนปวด",
    "คะแนนความปวด",
    "ปวดแค่ไหน",
    "ปวดมากไหม",
    "ปวดเท่าไร",
    "กี่คะแนน",
    "ความปวด",
    "pain score",
    "out of 10",
    "how bad is the pain"
   ]
  },
  "White Blood Cell Count": {
   "kind": "document",
   "icon": "blood",
   "name": [
    "เม็ดเลือดขาว",
    "White blood cells"
   ],
   "ask": [
    "ขอดูค่าเม็ดเลือดขาว",
    "May I see the white blood cell count?"
   ],
   "words": [
    "เม็ดเลือดขาว",
    "ค่าเม็ดเลือดขาว",
    "wbc",
    "white blood cell",
    "white cell",
    "cbc",
    "ความสมบูรณ์ของเม็ดเลือด",
    "ผลเลือด",
    "ผลตรวจเลือด",
    "ผลแล็บ",
    "ผลแลป",
    "ผลแลบ",
    "ค่าแล็บ",
    "blood test",
    "lab result"
   ]
  },
  "Previous MRSA Infection or Colonization": {
   "kind": "document",
   "icon": "history",
   "name": [
    "ประวัติเชื้อ MRSA",
    "MRSA history"
   ],
   "ask": [
    "ขอดูประวัติเชื้อ MRSA",
    "May I see the MRSA history?"
   ],
   "words": [
    "mrsa",
    "เชื้อดื้อยา",
    "ดื้อยา",
    "resistant"
   ]
  },
  "Recent Hospitalization or Antibiotic Exposure": {
   "kind": "ask",
   "icon": "history",
   "name": [
    "นอน รพ. หรือได้ยาปฏิชีวนะ",
    "Recent hospital stay or antibiotics"
   ],
   "ask": [
    "ช่วงนี้เคยนอนโรงพยาบาลหรือได้ยาปฏิชีวนะไหม",
    "Have you been in hospital or had antibiotics recently?"
   ],
   "words": [
    "นอนโรงพยาบาล",
    "เข้าโรงพยาบาล",
    "นอน รพ",
    "เข้า รพ",
    "แอดมิท",
    "hospital",
    "admitted",
    "ยาปฏิชีวนะ",
    "กินยาปฏิชีวนะ",
    "ได้ยาปฏิชีวนะ",
    "ยาฆ่าเชื้อ",
    "กินยาฆ่าเชื้อ",
    "ยาแก้อักเสบ",
    "กินยาแก้อักเสบ",
    "antibiotic"
   ]
  },
  "Rapid Antigen Detection Test": {
   "kind": "document",
   "icon": "other",
   "name": [
    "ผลตรวจเชื้อแบบเร็ว",
    "Rapid antigen test"
   ],
   "ask": [
    "ขอดูผลตรวจเชื้อแบบเร็ว",
    "May I see the rapid antigen test?"
   ],
   "words": [
    "ตรวจเชื้อ",
    "ผลตรวจเชื้อ",
    "เชื้อในคอ",
    "ป้ายคอ",
    "rapid antigen",
    "rapid test",
    "strep"
   ]
  },
  "Previous Reported Drug Reaction": {
   "kind": "ask",
   "icon": "allergy",
   "name": [
    "เคยมีอาการหลังกินยา",
    "Past drug reaction"
   ],
   "ask": [
    "เคยกินยาแล้วมีอาการผิดปกติไหม",
    "Have you ever had a bad reaction to a medicine?"
   ],
   "words": [
    "กินยาแล้วมีอาการ",
    "มีอาการหลังกินยา",
    "มีอาการจากยา",
    "ตอนนั้นมีอาการ",
    "ตอนนั้นเป็นยังไง",
    "ตอนนั้นเป็นอะไร",
    "ครั้งนั้นมีอาการ",
    "แพ้แล้วมีอาการ",
    "แพ้แล้วเป็นยังไง",
    "แพ้มากี่",
    "แพ้เมื่อไร",
    "แพ้ตั้งแต่",
    "ผลข้างเคียง",
    "bad reaction",
    "drug reaction",
    "side effect",
    "clarithromycin",
    "แพ้ยา",
    "แพ้อะไร",
    "เคยแพ้",
    "ประวัติแพ้",
    "ประวัติการแพ้",
    "อาการแพ้",
    "แพ้ไหม",
    "drug allergy",
    "allergy",
    "allergies",
    "allergic"
   ]
  },
  "Previous Penicillin Exposure": {
   "kind": "ask",
   "icon": "pill",
   "name": [
    "เคยใช้ยากลุ่ม Penicillin",
    "Past penicillin use"
   ],
   "ask": [
    "เคยกินยากลุ่ม Penicillin มาก่อนไหม",
    "Have you taken a penicillin before?"
   ],
   "words": [
    "penicillin",
    "เพนนิซิลลิน",
    "เพนิซิลลิน",
    "amoxicillin",
    "อะม็อกซี่",
    "อะม็อกซิซิลลิน",
    "ยาปฏิชีวนะ",
    "กินยาปฏิชีวนะ",
    "ได้ยาปฏิชีวนะ",
    "ยาฆ่าเชื้อ",
    "กินยาฆ่าเชื้อ",
    "ยาแก้อักเสบ",
    "กินยาแก้อักเสบ",
    "antibiotic"
   ]
  },
  "Current Documented Allergy Status": {
   "kind": "document",
   "icon": "allergy",
   "name": [
    "ประวัติแพ้ยาในแฟ้ม",
    "Allergy record"
   ],
   "ask": [
    "ขอดูประวัติแพ้ยาในแฟ้ม",
    "May I see the allergy record?"
   ],
   "words": [
    "แพ้ยาในแฟ้ม",
    "ประวัติแพ้ยาในแฟ้ม",
    "ประวัติแพ้ยาที่บันทึก",
    "บันทึกแพ้ยา",
    "บันทึกการแพ้ยา",
    "บัตรแพ้ยา",
    "allergy record",
    "allergy status",
    "allergy label",
    "documented allergy"
   ]
  },
  "Proposed Antibiotic": {
   "kind": "document",
   "icon": "plan",
   "name": [
    "ยาปฏิชีวนะที่แพทย์พิจารณา",
    "Proposed antibiotic"
   ],
   "ask": [
    "ขอดูยาปฏิชีวนะที่แพทย์พิจารณา",
    "May I see the proposed antibiotic?"
   ],
   "words": [
    "ยาปฏิชีวนะที่",
    "ยาปฏิชีวนะที่แพทย์",
    "ยาที่หมอสั่ง",
    "ยาที่หมอจะให้",
    "ยาที่แพทย์",
    "ใบสั่งยา",
    "proposed antibiotic",
    "planned antibiotic",
    "prescription"
   ]
  },
  "Psychiatric Diagnosis": {
   "kind": "document",
   "icon": "brain",
   "name": [
    "การวินิจฉัยทางจิตเวช",
    "Psychiatric diagnosis"
   ],
   "ask": [
    "ขอดูการวินิจฉัยทางจิตเวช",
    "May I see the psychiatric diagnosis?"
   ],
   "words": [
    "จิตเวช",
    "จิตแพทย์",
    "psychiatric",
    "mental health",
    "วินิจฉัย",
    "เป็นโรคอะไร",
    "มีโรคอะไร",
    "โรคประจำตัว",
    "หมอบอกว่าเป็น",
    "หมอว่าเป็น",
    "diagnosis",
    "diagnosed",
    "medical condition",
    "long-term condition",
    "underlying"
   ]
  },
  "Previous Episode": {
   "kind": "ask",
   "icon": "history",
   "name": [
    "อาการครั้งก่อน",
    "Previous episode"
   ],
   "ask": [
    "ก่อนหน้านี้เคยมีอาการจนต้องนอนโรงพยาบาลไหม",
    "Have your symptoms ever put you in hospital?"
   ],
   "words": [
    "ครั้งก่อน",
    "เคยมีอาการ",
    "เคยเป็นแบบนี้",
    "เคยเป็นมาก่อน",
    "previous episode",
    "happened before",
    "นอนโรงพยาบาล",
    "เข้าโรงพยาบาล",
    "นอน รพ",
    "เข้า รพ",
    "แอดมิท",
    "hospital",
    "admitted"
   ]
  },
  "Current Mood Status": {
   "kind": "document",
   "icon": "brain",
   "name": [
    "สภาพอารมณ์ตอนนี้",
    "Mood now"
   ],
   "ask": [
    "ขอดูผลประเมินอารมณ์ตอนนี้",
    "May I see the current mood assessment?"
   ],
   "words": [
    "อารมณ์",
    "สภาพอารมณ์",
    "ซึมเศร้า",
    "คึก",
    "mood",
    "depress",
    "manic"
   ]
  },
  "Current Maintenance Medication": {
   "kind": "ask",
   "icon": "pill",
   "name": [
    "ยาที่กินประจำ",
    "Regular medicines"
   ],
   "ask": [
    "ตอนนี้กินยาประจำอะไรอยู่",
    "Which regular medicine do you take now?"
   ],
   "words": [
    "lithium",
    "ลิเทียม",
    "ลิเธียม",
    "กินยาอะไร",
    "กินยาไร",
    "กินยาอยู่",
    "กินยาตัวไหน",
    "กินยาไหม",
    "กินยาประจำ",
    "มียาประจำ",
    "ยาที่กิน",
    "ยาที่ใช้",
    "ยาประจำ",
    "ยากินประจำ",
    "ยาเดิม",
    "ใช้ยาอะไร",
    "ใช้ยาอยู่",
    "ใช้ยาไหม",
    "ทานยาอะไร",
    "ทานยาอยู่",
    "มียาอะไร",
    "ยาอะไรอยู่",
    "ยาอะไรบ้าง",
    "มียากิน",
    "ยาชื่ออะไร",
    "วันละกี่เม็ด",
    "ครั้งละกี่เม็ด",
    "กี่เม็ด",
    "กินยาวันละ",
    "กินยาครั้งละ",
    "ยาละลายลิ่มเลือด",
    "ยากันเลือดแข็ง",
    "ยาต้านการแข็งตัว",
    "current medication",
    "current medicine",
    "medication",
    "medicine",
    "taking any drug",
    "blood thinner",
    "anticoagulant",
    "ซื้อยา",
    "ยาแก้ปวด",
    "กินยาแก้ปวด",
    "พารา",
    "พาราเซตามอล",
    "ไอบูโพรเฟน",
    "แอสไพริน",
    "paracetamol",
    "ibuprofen",
    "aspirin",
    "nsaid",
    "painkiller",
    "กินยาความดัน",
    "ยาความดัน",
    "ยาลดความดัน",
    "blood pressure medicine",
    "bp medicine",
    "กินยาเบาหวาน",
    "ยาเบาหวาน",
    "ยาลดน้ำตาล",
    "อินซูลิน",
    "diabetes medicine",
    "insulin",
    "กินยาลดไขมัน",
    "กินยาไขมัน",
    "ยาลดไขมัน",
    "ยาไขมัน",
    "cholesterol medicine",
    "statin",
    "ยาอื่น",
    "ยาตัวอื่น",
    "ยาอย่างอื่น",
    "other medicine",
    "other medication",
    "anything else"
   ]
  },
  "Duration of Lithium Treatment": {
   "kind": "ask",
   "icon": "time",
   "name": [
    "ระยะเวลาที่กิน Lithium",
    "Time on lithium"
   ],
   "ask": [
    "กิน Lithium มานานแค่ไหน",
    "How long have you taken lithium?"
   ],
   "words": [
    "lithium มานาน",
    "lithium มากี่",
    "ลิเทียมมานาน",
    "ลิเธียมมานาน",
    "taken lithium",
    "on lithium",
    "กินยามานาน",
    "กินยามากี่",
    "กินยานี้มานาน",
    "กินยานานแค่ไหน",
    "ใช้ยามานาน",
    "ใช้ยามากี่",
    "ใช้ยานานแค่ไหน",
    "been taking",
    "on this medicine"
   ]
  },
  "Medication Adherence": {
   "kind": "ask",
   "icon": "pill",
   "name": [
    "กินยาสม่ำเสมอ",
    "Adherence"
   ],
   "ask": [
    "กินยาครบทุกมื้อไหม มีลืมบ้างไหม",
    "Do you take every dose, or miss some?"
   ],
   "words": [
    "กินยาครบ",
    "กินยาสม่ำเสมอ",
    "สม่ำเสมอ",
    "ลืมกินยา",
    "ลืมยา",
    "ลืมบ้าง",
    "ลืมไหม",
    "ขาดยา",
    "หยุดยาเอง",
    "กินยาตรงเวลา",
    "กินยาทุกวัน",
    "adherence",
    "every dose",
    "miss a dose",
    "miss some",
    "miss doses",
    "forget",
    "regularly"
   ]
  },
  "Total Serum Calcium": {
   "kind": "document",
   "icon": "blood",
   "name": [
    "แคลเซียมในเลือด",
    "Calcium"
   ],
   "ask": [
    "ขอดูค่าแคลเซียมในเลือด",
    "May I see the calcium result?"
   ],
   "words": [
    "แคลเซียม",
    "แคลเซียมในเลือด",
    "calcium",
    "เกลือแร่",
    "อิเล็กโทรไลต์",
    "electrolyte",
    "ผลเลือด",
    "ผลตรวจเลือด",
    "ผลแล็บ",
    "ผลแลป",
    "ผลแลบ",
    "ค่าแล็บ",
    "blood test",
    "lab result"
   ]
  },
  "TSH": {
   "kind": "document",
   "icon": "blood",
   "name": [
    "ค่า TSH",
    "TSH"
   ],
   "ask": [
    "ขอดูค่า TSH",
    "May I see the TSH result?"
   ],
   "words": [
    "tsh",
    "ไทรอยด์",
    "ค่าไทรอยด์",
    "thyroid",
    "ผลเลือด",
    "ผลตรวจเลือด",
    "ผลแล็บ",
    "ผลแลป",
    "ผลแลบ",
    "ค่าแล็บ",
    "blood test",
    "lab result"
   ]
  },
  "Free T4": {
   "kind": "document",
   "icon": "blood",
   "name": [
    "ค่า Free T4",
    "Free T4"
   ],
   "ask": [
    "ขอดูค่า Free T4",
    "May I see the free T4 result?"
   ],
   "words": [
    "free t4",
    "ft4",
    "ไทรอยด์",
    "ค่าไทรอยด์",
    "thyroid",
    "ผลเลือด",
    "ผลตรวจเลือด",
    "ผลแล็บ",
    "ผลแลป",
    "ผลแลบ",
    "ค่าแล็บ",
    "blood test",
    "lab result"
   ]
  },
  "Current Neurological Symptoms": {
   "kind": "ask",
   "icon": "brain",
   "name": [
    "อาการทางระบบประสาท",
    "Nervous system symptoms"
   ],
   "ask": [
    "มีเดินเซหรือพูดไม่ชัดไหม",
    "Any trouble walking steadily or speaking clearly?"
   ],
   "words": [
    "เดินเซ",
    "ทรงตัว",
    "พูดไม่ชัด",
    "ระบบประสาท",
    "unsteady",
    "slurred",
    "walking",
    "speaking clearly",
    "neurological",
    "อาการ",
    "มีอาการ",
    "มีอาการอะไร",
    "อาการเป็นยังไง",
    "อาการเป็นอย่างไร",
    "symptom",
    "symptoms"
   ]
  },
  "Current Gastrointestinal Symptoms": {
   "kind": "ask",
   "icon": "symptom",
   "name": [
    "อาการทางเดินอาหาร",
    "Stomach and bowel symptoms"
   ],
   "ask": [
    "มีคลื่นไส้ อาเจียน หรือท้องเสียไหม",
    "Any nausea, vomiting or diarrhea?"
   ],
   "words": [
    "คลื่นไส้",
    "อาเจียน",
    "คลื่นไส้อาเจียน",
    "ท้องเสีย",
    "ถ่ายเหลว",
    "ทางเดินอาหาร",
    "nausea",
    "vomit",
    "diarrhea",
    "อาการ",
    "มีอาการ",
    "มีอาการอะไร",
    "อาการเป็นยังไง",
    "อาการเป็นอย่างไร",
    "symptom",
    "symptoms"
   ]
  },
  "Gestational Age at Birth": {
   "kind": "ask",
   "icon": "baby",
   "name": [
    "อายุครรภ์ตอนคลอด",
    "Weeks at birth"
   ],
   "ask": [
    "คลอดตอนอายุครรภ์เท่าไร",
    "How many weeks was the pregnancy at birth?"
   ],
   "words": [
    "อายุครรภ์",
    "อายุครรภ์ตอนคลอด",
    "คลอดก่อนกำหนด",
    "คลอดตอน",
    "กี่สัปดาห์",
    "gestational age",
    "preterm",
    "how many weeks"
   ]
  },
  "Postnatal Age": {
   "kind": "ask",
   "icon": "time",
   "name": [
    "อายุหลังคลอด",
    "Age since birth"
   ],
   "ask": [
    "คลอดมากี่ชั่วโมงแล้ว",
    "How many hours since birth?"
   ],
   "words": [
    "อายุหลังคลอด",
    "คลอดมา",
    "คลอดมากี่ชั่วโมง",
    "เกิดมากี่",
    "กี่ชั่วโมง",
    "อายุเท่า",
    "อายุกี่",
    "since birth",
    "how old"
   ]
  },
  "Postmenstrual Age": {
   "kind": "document",
   "icon": "baby",
   "name": [
    "อายุครรภ์รวมหลังคลอด",
    "Postmenstrual age"
   ],
   "ask": [
    "ขอดูอายุครรภ์รวมหลังคลอด",
    "May I see the postmenstrual age?"
   ],
   "words": [
    "อายุครรภ์รวม",
    "อายุครรภ์รวมหลังคลอด",
    "postmenstrual",
    "pma"
   ]
  },
  "Birth Weight": {
   "kind": "document",
   "icon": "baby",
   "name": [
    "น้ำหนักแรกเกิด",
    "Birth weight"
   ],
   "ask": [
    "ขอดูน้ำหนักแรกเกิด",
    "May I see the birth weight?"
   ],
   "words": [
    "น้ำหนักแรกเกิด",
    "น้ำหนักแรกคลอด",
    "น้ำหนักตอนเกิด",
    "birth weight"
   ]
  },
  "Current Dosing Weight": {
   "kind": "document",
   "icon": "scale",
   "name": [
    "น้ำหนักที่ใช้คำนวณยา",
    "Dosing weight"
   ],
   "ask": [
    "ขอดูน้ำหนักที่ใช้คำนวณยา",
    "May I see the dosing weight?"
   ],
   "words": [
    "น้ำหนักที่ใช้",
    "น้ำหนักที่ใช้คำนวณ",
    "น้ำหนักคำนวณ",
    "น้ำหนักตอนนี้",
    "น้ำหนักปัจจุบัน",
    "dosing weight",
    "น้ำหนัก",
    "ชั่งน้ำหนัก",
    "หนักเท่า",
    "หนักกี่",
    "weight",
    "how heavy"
   ]
  },
  "Maternal Rupture of Membranes": {
   "kind": "ask",
   "icon": "pregnant",
   "name": [
    "ถุงน้ำคร่ำแตกก่อนคลอด",
    "Waters broke before birth"
   ],
   "ask": [
    "ถุงน้ำคร่ำแตกก่อนคลอดกี่ชั่วโมง",
    "How long before birth did the waters break?"
   ],
   "words": [
    "ถุงน้ำคร่ำ",
    "น้ำคร่ำ",
    "น้ำเดิน",
    "น้ำเดินก่อนคลอด",
    "น้ำเดินมากี่",
    "น้ำแตกก่อนคลอด",
    "waters break",
    "membrane",
    "rupture"
   ]
  },
  "Maternal Intrapartum Temperature": {
   "kind": "document",
   "icon": "thermo",
   "name": [
    "ไข้ของแม่ตอนคลอด",
    "Mother's temperature in labor"
   ],
   "ask": [
    "ขอดูอุณหภูมิของแม่ระหว่างคลอด",
    "May I see the mother's temperature in labor?"
   ],
   "words": [
    "อุณหภูมิของแม่",
    "อุณหภูมิแม่",
    "แม่มีไข้",
    "แม่เป็นไข้",
    "ไข้แม่",
    "ไข้ของแม่",
    "ไข้ระหว่างคลอด",
    "ไข้ตอนคลอด",
    "mother's temperature",
    "maternal temperature",
    "maternal fever"
   ]
  },
  "Maternal GBS Status": {
   "kind": "document",
   "icon": "pregnant",
   "name": [
    "ผล GBS ของแม่",
    "Mother's GBS result"
   ],
   "ask": [
    "ขอดูผลตรวจ GBS ของแม่",
    "May I see the mother's GBS result?"
   ],
   "words": [
    "gbs",
    "เชื้อ gbs",
    "ติดเชื้อ gbs",
    "ตรวจ gbs",
    "group b strep"
   ]
  },
  "Adequate Intrapartum Antibiotic Prophylaxis": {
   "kind": "document",
   "icon": "pregnant",
   "name": [
    "ยาปฏิชีวนะที่แม่ได้ตอนคลอด",
    "Mother's antibiotics in labor"
   ],
   "ask": [
    "ขอดูบันทึกยาปฏิชีวนะที่แม่ได้ระหว่างคลอด",
    "May I see the mother's antibiotic record in labor?"
   ],
   "words": [
    "ยาปฏิชีวนะที่แม่",
    "แม่ได้ยา",
    "แม่ได้ยาปฏิชีวนะ",
    "ยาปฏิชีวนะระหว่างคลอด",
    "ยาปฏิชีวนะตอนคลอด",
    "prophylaxis",
    "antibiotics in labor",
    "mother's antibiotic"
   ]
  },
  "Current Symptoms": {
   "kind": "ask",
   "icon": "symptom",
   "name": [
    "อาการตอนนี้",
    "Symptoms now"
   ],
   "ask": [
    "ตอนนี้มีอาการอะไรบ้าง",
    "What symptoms are there now?"
   ],
   "words": [
    "อาการตอนนี้",
    "symptoms now",
    "อาการ",
    "มีอาการ",
    "มีอาการอะไร",
    "อาการเป็นยังไง",
    "อาการเป็นอย่างไร",
    "symptom",
    "symptoms"
   ]
  },
  "Capillary Refill Time": {
   "kind": "measure",
   "icon": "heart",
   "name": [
    "เลือดฝอยไหลกลับ (CRT)",
    "Capillary refill (CRT)"
   ],
   "ask": [
    "ขอวัดเวลาเลือดฝอยไหลกลับ",
    "May I check the capillary refill time?"
   ],
   "words": [
    "เลือดฝอย",
    "เลือดฝอยไหลกลับ",
    "ไหลกลับ",
    "capillary refill",
    "crt"
   ]
  },
  "Blood Glucose": {
   "kind": "measure",
   "icon": "blood",
   "name": [
    "น้ำตาลในเลือด",
    "Blood glucose"
   ],
   "ask": [
    "ขอเจาะตรวจน้ำตาลในเลือด",
    "May I check the blood glucose?"
   ],
   "words": [
    "เจาะน้ำตาล",
    "ตรวจน้ำตาล",
    "เจาะตรวจน้ำตาล",
    "dtx",
    "ระดับน้ำตาล",
    "ค่าน้ำตาล",
    "น้ำตาลในเลือด",
    "น้ำตาลเท่า",
    "ผลน้ำตาล",
    "คุมน้ำตาล",
    "คุมเบาหวาน",
    "เบาหวานคุมได้",
    "blood sugar",
    "glucose",
    "diabetes control"
   ]
  },
  "Initial CRP": {
   "kind": "document",
   "icon": "blood",
   "name": [
    "CRP ครั้งแรก",
    "First CRP"
   ],
   "ask": [
    "ขอดูผล CRP ครั้งแรก",
    "May I see the first CRP result?"
   ],
   "words": [
    "crp",
    "ค่าอักเสบ",
    "ค่าการอักเสบ",
    "ผลเลือด",
    "ผลตรวจเลือด",
    "ผลแล็บ",
    "ผลแลป",
    "ผลแลบ",
    "ค่าแล็บ",
    "blood test",
    "lab result"
   ]
  },
  "Urine Output": {
   "kind": "document",
   "icon": "urine",
   "name": [
    "ปริมาณปัสสาวะ",
    "Urine output"
   ],
   "ask": [
    "ขอดูบันทึกปริมาณปัสสาวะ",
    "May I see the urine output record?"
   ],
   "words": [
    "ปริมาณปัสสาวะ",
    "ปัสสาวะออก",
    "ฉี่ออก",
    "ปัสสาวะน้อย",
    "ปัสสาวะกี่",
    "urine output"
   ]
  },
  "Perinatal Asphyxia or HIE": {
   "kind": "document",
   "icon": "baby",
   "name": [
    "ขาดออกซิเจนช่วงคลอด",
    "Lack of oxygen at birth"
   ],
   "ask": [
    "ขอดูประวัติขาดออกซิเจนช่วงคลอด",
    "May I see any record of lack of oxygen at birth?"
   ],
   "words": [
    "ขาดออกซิเจน",
    "ขาดออกซิเจนช่วงคลอด",
    "asphyxia",
    "hypoxic",
    "lack of oxygen"
   ]
  },
  "Previous Antibiotic Exposure": {
   "kind": "ask",
   "icon": "pill",
   "name": [
    "ยาปฏิชีวนะที่เคยได้",
    "Past antibiotics"
   ],
   "ask": [
    "ก่อนหน้านี้ได้ยาปฏิชีวนะมาหรือยัง",
    "Any antibiotics before this?"
   ],
   "words": [
    "ยาปฏิชีวนะ",
    "กินยาปฏิชีวนะ",
    "ได้ยาปฏิชีวนะ",
    "ยาฆ่าเชื้อ",
    "กินยาฆ่าเชื้อ",
    "ยาแก้อักเสบ",
    "กินยาแก้อักเสบ",
    "antibiotic",
    "ได้ยาอะไร",
    "กินยาอะไร",
    "กินยาไร",
    "กินยาอยู่",
    "กินยาตัวไหน",
    "กินยาไหม",
    "กินยาประจำ",
    "มียาประจำ",
    "ยาที่กิน",
    "ยาที่ใช้",
    "ยาประจำ",
    "ยากินประจำ",
    "ยาเดิม",
    "ใช้ยาอะไร",
    "ใช้ยาอยู่",
    "ใช้ยาไหม",
    "ทานยาอะไร",
    "ทานยาอยู่",
    "มียาอะไร",
    "ยาอะไรอยู่",
    "ยาอะไรบ้าง",
    "มียากิน",
    "ยาชื่ออะไร",
    "วันละกี่เม็ด",
    "ครั้งละกี่เม็ด",
    "กี่เม็ด",
    "กินยาวันละ",
    "กินยาครั้งละ",
    "ยาละลายลิ่มเลือด",
    "ยากันเลือดแข็ง",
    "ยาต้านการแข็งตัว",
    "current medication",
    "current medicine",
    "medication",
    "medicine",
    "taking any drug",
    "blood thinner",
    "anticoagulant"
   ]
  },
  "Epilepsy Classification": {
   "kind": "document",
   "icon": "brain",
   "name": [
    "ชนิดโรคลมชัก",
    "Epilepsy type"
   ],
   "ask": [
    "ขอดูชนิดของโรคลมชัก",
    "May I see the type of epilepsy?"
   ],
   "words": [
    "ชนิดของโรคลมชัก",
    "ชนิดลมชัก",
    "ชักแบบไหน",
    "ลมชักแบบไหน",
    "วินิจฉัย",
    "type of epilepsy",
    "type of seizure",
    "classification",
    "diagnosis"
   ]
  },
  "Duration of Epilepsy": {
   "kind": "ask",
   "icon": "time",
   "name": [
    "ระยะเวลาที่เป็นลมชัก",
    "Epilepsy duration"
   ],
   "ask": [
    "เป็นโรคลมชักมากี่ปีแล้ว",
    "How long have you had epilepsy?"
   ],
   "words": [
    "เป็นโรคลมชักมา",
    "เป็นลมชักมา",
    "ลมชักมากี่ปี",
    "had epilepsy",
    "โรคประจำตัว",
    "ประวัติโรค",
    "ประวัติเจ็บป่วย",
    "ประวัติการเจ็บป่วย",
    "เคยป่วย",
    "เคยเป็นอะไร",
    "เคยเป็นโรค",
    "มีโรคอะไร",
    "เป็นโรคอะไร",
    "โรคความดัน",
    "เป็นความดัน",
    "ความดันสูงไหม",
    "เบาหวาน",
    "เป็นเบาหวาน",
    "โรคเบาหวาน",
    "โรคไต",
    "โรคหัวใจ",
    "โรคตับ",
    "โรคกระเพาะ",
    "แผลในกระเพาะ",
    "medical condition",
    "long-term condition",
    "medical history",
    "past history",
    "underlying",
    "chronic disease",
    "diabetes",
    "hypertension",
    "high blood pressure",
    "kidney disease",
    "heart disease",
    "liver disease",
    "stomach ulcer",
    "peptic ulcer",
    "เป็นมานาน",
    "เป็นมานานแค่ไหน",
    "เป็นมานานเท่าไร",
    "เป็นมากี่วัน",
    "เป็นมากี่เดือน",
    "เป็นมากี่",
    "เป็นมาตั้งแต่",
    "กี่วันแล้ว",
    "นานแค่ไหน",
    "นานหรือยัง",
    "มานานเท่าไร",
    "มากี่ชั่วโมง",
    "มากี่วัน",
    "มากี่สัปดาห์",
    "มากี่อาทิตย์",
    "มากี่เดือน",
    "มากี่ปี",
    "ตั้งแต่เมื่อ",
    "เริ่มเมื่อ",
    "เริ่มตั้งแต่",
    "เริ่มเป็น",
    "เริ่มมีอาการ",
    "how long",
    "since when",
    "when did it start"
   ]
  },
  "Last Reported Seizure": {
   "kind": "ask",
   "icon": "brain",
   "name": [
    "ชักครั้งล่าสุด",
    "Last seizure"
   ],
   "ask": [
    "ชักครั้งล่าสุดเมื่อไร",
    "When was your last seizure?"
   ],
   "words": [
    "ชักครั้งล่าสุด",
    "ชักครั้งสุดท้าย",
    "ชักล่าสุด",
    "ยังชัก",
    "มีชัก",
    "ชักบ่อย",
    "เคยชัก",
    "ชัก",
    "last seizure",
    "seizure"
   ]
  },
  "Current Antiseizure Medication": {
   "kind": "ask",
   "icon": "pill",
   "name": [
    "ยากันชัก",
    "Seizure medicine"
   ],
   "ask": [
    "ตอนนี้กินยากันชักอะไรอยู่",
    "Which seizure medicine do you take now?"
   ],
   "words": [
    "ยากันชัก",
    "กินยากันชัก",
    "phenytoin",
    "ฟีนิโทอิน",
    "เฟนิโทอิน",
    "seizure medicine",
    "กินยาอะไร",
    "กินยาไร",
    "กินยาอยู่",
    "กินยาตัวไหน",
    "กินยาไหม",
    "กินยาประจำ",
    "มียาประจำ",
    "ยาที่กิน",
    "ยาที่ใช้",
    "ยาประจำ",
    "ยากินประจำ",
    "ยาเดิม",
    "ใช้ยาอะไร",
    "ใช้ยาอยู่",
    "ใช้ยาไหม",
    "ทานยาอะไร",
    "ทานยาอยู่",
    "มียาอะไร",
    "ยาอะไรอยู่",
    "ยาอะไรบ้าง",
    "มียากิน",
    "ยาชื่ออะไร",
    "วันละกี่เม็ด",
    "ครั้งละกี่เม็ด",
    "กี่เม็ด",
    "กินยาวันละ",
    "กินยาครั้งละ",
    "ยาละลายลิ่มเลือด",
    "ยากันเลือดแข็ง",
    "ยาต้านการแข็งตัว",
    "current medication",
    "current medicine",
    "medication",
    "medicine",
    "taking any drug",
    "blood thinner",
    "anticoagulant",
    "ซื้อยา",
    "ยาแก้ปวด",
    "กินยาแก้ปวด",
    "พารา",
    "พาราเซตามอล",
    "ไอบูโพรเฟน",
    "แอสไพริน",
    "paracetamol",
    "ibuprofen",
    "aspirin",
    "nsaid",
    "painkiller",
    "กินยาความดัน",
    "ยาความดัน",
    "ยาลดความดัน",
    "blood pressure medicine",
    "bp medicine",
    "กินยาเบาหวาน",
    "ยาเบาหวาน",
    "ยาลดน้ำตาล",
    "อินซูลิน",
    "diabetes medicine",
    "insulin",
    "กินยาลดไขมัน",
    "กินยาไขมัน",
    "ยาลดไขมัน",
    "ยาไขมัน",
    "cholesterol medicine",
    "statin",
    "ยาอื่น",
    "ยาตัวอื่น",
    "ยาอย่างอื่น",
    "other medicine",
    "other medication",
    "anything else"
   ]
  },
  "Duration of Current Phenytoin Dose": {
   "kind": "ask",
   "icon": "time",
   "name": [
    "ระยะเวลาที่กินขนาดนี้",
    "Time on this dose"
   ],
   "ask": [
    "กิน Phenytoin ขนาดนี้มานานแค่ไหน",
    "How long have you taken this phenytoin dose?"
   ],
   "words": [
    "phenytoin ขนาดนี้",
    "ขนาดนี้มานาน",
    "กินขนาดนี้",
    "ขนาดนี้",
    "this dose",
    "this phenytoin dose",
    "กินยามานาน",
    "กินยามากี่",
    "กินยานี้มานาน",
    "กินยานานแค่ไหน",
    "ใช้ยามานาน",
    "ใช้ยามากี่",
    "ใช้ยานานแค่ไหน",
    "been taking",
    "on this medicine"
   ]
  },
  "Serum Albumin": {
   "kind": "document",
   "icon": "blood",
   "name": [
    "อัลบูมินในเลือด",
    "Albumin"
   ],
   "ask": [
    "ขอดูค่าอัลบูมินในเลือด",
    "May I see the albumin result?"
   ],
   "words": [
    "อัลบูมิน",
    "อัลบูมินในเลือด",
    "albumin",
    "ผลเลือด",
    "ผลตรวจเลือด",
    "ผลแล็บ",
    "ผลแลป",
    "ผลแลบ",
    "ค่าแล็บ",
    "blood test",
    "lab result"
   ]
  },
  "AST": {
   "kind": "document",
   "icon": "liver",
   "name": [
    "ค่าตับ AST",
    "AST"
   ],
   "ask": [
    "ขอดูค่าตับ AST",
    "May I see the AST result?"
   ],
   "words": [
    "ค่าตับ ast",
    "ค่า ast",
    "ผล ast",
    "ast",
    "sgot",
    "ค่าตับ",
    "การทำงานของตับ",
    "ตับทำงาน",
    "ตับเป็นยังไง",
    "ผลตับ",
    "เอนไซม์ตับ",
    "liver function",
    "liver enzyme",
    "lft",
    "ผลเลือด",
    "ผลตรวจเลือด",
    "ผลแล็บ",
    "ผลแลป",
    "ผลแลบ",
    "ค่าแล็บ",
    "blood test",
    "lab result"
   ]
  },
  "ALT": {
   "kind": "document",
   "icon": "liver",
   "name": [
    "ค่าตับ ALT",
    "ALT"
   ],
   "ask": [
    "ขอดูค่าตับ ALT",
    "May I see the ALT result?"
   ],
   "words": [
    "ค่าตับ alt",
    "ค่า alt",
    "ผล alt",
    "alt",
    "sgpt",
    "ค่าตับ",
    "การทำงานของตับ",
    "ตับทำงาน",
    "ตับเป็นยังไง",
    "ผลตับ",
    "เอนไซม์ตับ",
    "liver function",
    "liver enzyme",
    "lft",
    "ผลเลือด",
    "ผลตรวจเลือด",
    "ผลแล็บ",
    "ผลแลป",
    "ผลแลบ",
    "ค่าแล็บ",
    "blood test",
    "lab result"
   ]
  },
  "Total Bilirubin": {
   "kind": "document",
   "icon": "liver",
   "name": [
    "บิลิรูบินรวม",
    "Total bilirubin"
   ],
   "ask": [
    "ขอดูค่าบิลิรูบินรวม",
    "May I see the total bilirubin result?"
   ],
   "words": [
    "บิลิรูบิน",
    "bilirubin",
    "ค่าตับ",
    "การทำงานของตับ",
    "ตับทำงาน",
    "ตับเป็นยังไง",
    "ผลตับ",
    "เอนไซม์ตับ",
    "liver function",
    "liver enzyme",
    "lft",
    "ผลเลือด",
    "ผลตรวจเลือด",
    "ผลแล็บ",
    "ผลแลป",
    "ผลแลบ",
    "ค่าแล็บ",
    "blood test",
    "lab result"
   ]
  },
  "Total Phenytoin Concentration": {
   "kind": "document",
   "icon": "blood",
   "name": [
    "ระดับยา Phenytoin รวม",
    "Total phenytoin level"
   ],
   "ask": [
    "ขอดูระดับยา Phenytoin รวม",
    "May I see the total phenytoin level?"
   ],
   "words": [
    "ระดับยา",
    "ระดับ phenytoin",
    "ระดับยา phenytoin",
    "ระดับยาในเลือด",
    "total phenytoin",
    "phenytoin level",
    "drug level",
    "ผลเลือด",
    "ผลตรวจเลือด",
    "ผลแล็บ",
    "ผลแลป",
    "ผลแลบ",
    "ค่าแล็บ",
    "blood test",
    "lab result"
   ]
  },
  "Current Free Phenytoin Concentration": {
   "kind": "document",
   "icon": "blood",
   "name": [
    "ระดับ Phenytoin อิสระ",
    "Free phenytoin level"
   ],
   "ask": [
    "ขอดูระดับ Phenytoin อิสระ",
    "May I see the free phenytoin level?"
   ],
   "words": [
    "phenytoin อิสระ",
    "ระดับ phenytoin อิสระ",
    "ระดับยา phenytoin อิสระ",
    "ระดับยาอิสระ",
    "free phenytoin"
   ]
  },
  "Pregnancy Status": {
   "kind": "ask",
   "icon": "pregnant",
   "name": [
    "ตั้งครรภ์",
    "Pregnancy"
   ],
   "ask": [
    "ตอนนี้ตั้งครรภ์อยู่ไหม",
    "Are you pregnant now?"
   ],
   "words": [
    "ตั้งครรภ์",
    "ตั้งท้อง",
    "ท้องไหม",
    "ท้องอยู่",
    "ท้องหรือ",
    "ท้องรึ",
    "ท้องกี่",
    "มีครรภ์",
    "อายุครรภ์",
    "pregnant",
    "pregnancy"
   ]
  },
  "Actual Body Weight": {
   "kind": "measure",
   "icon": "scale",
   "name": [
    "น้ำหนักจริง",
    "Actual weight"
   ],
   "ask": [
    "ขอชั่งน้ำหนักจริง",
    "May I check the actual weight?"
   ],
   "words": [
    "น้ำหนักจริง",
    "actual weight",
    "น้ำหนัก",
    "ชั่งน้ำหนัก",
    "หนักเท่า",
    "หนักกี่",
    "weight",
    "how heavy"
   ]
  },
  "BMI": {
   "kind": "document",
   "icon": "score",
   "name": [
    "ดัชนีมวลกาย BMI",
    "BMI"
   ],
   "ask": [
    "ขอดูดัชนีมวลกาย BMI",
    "May I see the BMI?"
   ],
   "words": [
    "bmi",
    "ดัชนีมวลกาย",
    "body mass index"
   ]
  },
  "Working Diagnosis": {
   "kind": "document",
   "icon": "plan",
   "name": [
    "การวินิจฉัยเบื้องต้น",
    "Working diagnosis"
   ],
   "ask": [
    "ขอดูการวินิจฉัยเบื้องต้น",
    "May I see the working diagnosis?"
   ],
   "words": [
    "วินิจฉัย",
    "วินิจฉัยเบื้องต้น",
    "หมอบอกว่าเป็น",
    "หมอว่าเป็น",
    "diagnosis",
    "diagnosed"
   ]
  },
  "Previous Serum Creatinine": {
   "kind": "document",
   "icon": "kidney",
   "name": [
    "Creatinine ย้อนหลัง",
    "Past creatinine"
   ],
   "ask": [
    "ขอดูค่า Creatinine ย้อนหลัง",
    "May I see the past creatinine results?"
   ],
   "words": [
    "creatinine ย้อนหลัง",
    "creatinine ครั้งก่อน",
    "creatinine เดิม",
    "ค่าไตเดิม",
    "ค่าไตครั้งก่อน",
    "ค่าไตย้อนหลัง",
    "past creatinine",
    "previous creatinine",
    "baseline creatinine"
   ]
  },
  "Laboratory-reported eGFR": {
   "kind": "document",
   "icon": "kidney",
   "name": [
    "ค่าไต eGFR จากแล็บ",
    "Lab eGFR"
   ],
   "ask": [
    "ขอดูค่าไต eGFR จากแล็บ",
    "May I see the eGFR from the lab?"
   ],
   "words": [
    "egfr",
    "gfr",
    "อัตราการกรอง",
    "ค่าไต",
    "การทำงานของไต",
    "ไตทำงาน",
    "ผลไต",
    "ไตเป็นยังไง",
    "ไตเป็นอย่างไร",
    "kidney function",
    "renal function",
    "ผลเลือด",
    "ผลตรวจเลือด",
    "ผลแล็บ",
    "ผลแลป",
    "ผลแลบ",
    "ค่าแล็บ",
    "blood test",
    "lab result"
   ]
  },
  "Renal Replacement Therapy": {
   "kind": "ask",
   "icon": "kidney",
   "name": [
    "การฟอกไต",
    "Dialysis"
   ],
   "ask": [
    "ฟอกไตอยู่ไหม",
    "Are you on dialysis?"
   ],
   "words": [
    "ฟอกไต",
    "ล้างไต",
    "ฟอกเลือด",
    "dialysis"
   ]
  },
  "Serum Magnesium": {
   "kind": "document",
   "icon": "blood",
   "name": [
    "แมกนีเซียม",
    "Magnesium"
   ],
   "ask": [
    "ขอดูค่าแมกนีเซียม",
    "May I see the magnesium result?"
   ],
   "words": [
    "แมกนีเซียม",
    "magnesium",
    "เกลือแร่",
    "อิเล็กโทรไลต์",
    "electrolyte",
    "ผลเลือด",
    "ผลตรวจเลือด",
    "ผลแล็บ",
    "ผลแลป",
    "ผลแลบ",
    "ค่าแล็บ",
    "blood test",
    "lab result"
   ]
  },
  "Baseline QTc": {
   "kind": "document",
   "icon": "heart",
   "name": [
    "QTc ก่อนเริ่มยา",
    "Baseline QTc"
   ],
   "ask": [
    "ขอดูค่า QTc ก่อนเริ่มยา",
    "May I see the baseline QTc?"
   ],
   "words": [
    "qtc",
    "qt",
    "คลื่นไฟฟ้าหัวใจ",
    "คลื่นหัวใจ",
    "ecg",
    "ekg"
   ]
  },
  "Urine Culture": {
   "kind": "document",
   "icon": "urine",
   "name": [
    "ผลเพาะเชื้อปัสสาวะ",
    "Urine culture"
   ],
   "ask": [
    "ขอดูผลเพาะเชื้อปัสสาวะ",
    "May I see the urine culture?"
   ],
   "words": [
    "เพาะเชื้อ",
    "ผลเพาะเชื้อ",
    "เพาะเชื้อปัสสาวะ",
    "เพาะเชื้อในปัสสาวะ",
    "เชื้ออะไร",
    "urine culture",
    "culture"
   ]
  },
  "Antimicrobial Susceptibility": {
   "kind": "document",
   "icon": "pill",
   "name": [
    "ผลความไวต่อยา",
    "Susceptibility result"
   ],
   "ask": [
    "ขอดูผลความไวของเชื้อต่อยา",
    "May I see the susceptibility result?"
   ],
   "words": [
    "ความไว",
    "ผลความไว",
    "ไวต่อยา",
    "เชื้อดื้อ",
    "เชื้อดื้อยา",
    "ดื้อยา",
    "susceptib",
    "sensitivity",
    "resistant"
   ]
  },
  "Blood Culture": {
   "kind": "document",
   "icon": "blood",
   "name": [
    "ผลเพาะเชื้อในเลือด",
    "Blood culture"
   ],
   "ask": [
    "ขอดูผลเพาะเชื้อในเลือด",
    "May I see the blood culture?"
   ],
   "words": [
    "เพาะเชื้อ",
    "ผลเพาะเชื้อ",
    "เพาะเชื้อในเลือด",
    "เพาะเชื้อเลือด",
    "blood culture",
    "culture",
    "hemoculture"
   ]
  },
  "Urinary Tract Obstruction": {
   "kind": "document",
   "icon": "urine",
   "name": [
    "ทางเดินปัสสาวะอุดตัน",
    "Urinary blockage"
   ],
   "ask": [
    "ขอดูผลตรวจทางเดินปัสสาวะอุดตัน",
    "May I see the check for urinary blockage?"
   ],
   "words": [
    "อุดตัน",
    "ทางเดินปัสสาวะ",
    "ทางเดินปัสสาวะอุดตัน",
    "นิ่ว",
    "obstruction",
    "blockage"
   ]
  },
  "Regular Medication": {
   "kind": "ask",
   "icon": "pill",
   "name": [
    "ยาที่กินประจำ",
    "Regular medicines"
   ],
   "ask": [
    "มียาที่กินประจำไหม",
    "Do you take any regular medicines?"
   ],
   "words": [
    "กินยาอะไร",
    "กินยาไร",
    "กินยาอยู่",
    "กินยาตัวไหน",
    "กินยาไหม",
    "กินยาประจำ",
    "มียาประจำ",
    "ยาที่กิน",
    "ยาที่ใช้",
    "ยาประจำ",
    "ยากินประจำ",
    "ยาเดิม",
    "ใช้ยาอะไร",
    "ใช้ยาอยู่",
    "ใช้ยาไหม",
    "ทานยาอะไร",
    "ทานยาอยู่",
    "มียาอะไร",
    "ยาอะไรอยู่",
    "ยาอะไรบ้าง",
    "มียากิน",
    "ยาชื่ออะไร",
    "วันละกี่เม็ด",
    "ครั้งละกี่เม็ด",
    "กี่เม็ด",
    "กินยาวันละ",
    "กินยาครั้งละ",
    "ยาละลายลิ่มเลือด",
    "ยากันเลือดแข็ง",
    "ยาต้านการแข็งตัว",
    "current medication",
    "current medicine",
    "medication",
    "medicine",
    "taking any drug",
    "blood thinner",
    "anticoagulant",
    "ซื้อยา",
    "ยาแก้ปวด",
    "กินยาแก้ปวด",
    "พารา",
    "พาราเซตามอล",
    "ไอบูโพรเฟน",
    "แอสไพริน",
    "paracetamol",
    "ibuprofen",
    "aspirin",
    "nsaid",
    "painkiller",
    "กินยาความดัน",
    "ยาความดัน",
    "ยาลดความดัน",
    "blood pressure medicine",
    "bp medicine",
    "กินยาเบาหวาน",
    "ยาเบาหวาน",
    "ยาลดน้ำตาล",
    "อินซูลิน",
    "diabetes medicine",
    "insulin",
    "กินยาลดไขมัน",
    "กินยาไขมัน",
    "ยาลดไขมัน",
    "ยาไขมัน",
    "cholesterol medicine",
    "statin",
    "ยาอื่น",
    "ยาตัวอื่น",
    "ยาอย่างอื่น",
    "other medicine",
    "other medication",
    "anything else"
   ]
  },
  "Patient": {
   "kind": "ask",
   "icon": "person",
   "name": [
    "ชื่อผู้ป่วย",
    "Patient name"
   ],
   "ask": [
    "ขอทราบชื่อ",
    "May I have your name?"
   ],
   "words": [
    "ชื่ออะไร",
    "ขอทราบชื่อ",
    "ชื่อผู้ป่วย",
    "ชื่อคนไข้",
    "ขอชื่อ",
    "ทวนชื่อ",
    "นามสกุล",
    "your name",
    "patient name"
   ]
  },
  "Diagnosis": {
   "kind": "document",
   "icon": "plan",
   "name": [
    "การวินิจฉัย",
    "Diagnosis"
   ],
   "ask": [
    "ขอดูการวินิจฉัย",
    "May I see the diagnosis?"
   ],
   "words": [
    "วินิจฉัย",
    "เป็นโรคอะไร",
    "มีโรคอะไร",
    "โรคประจำตัว",
    "หมอบอกว่าเป็น",
    "หมอว่าเป็น",
    "diagnosis",
    "diagnosed",
    "medical condition",
    "long-term condition",
    "underlying"
   ]
  },
  "Indication for Posaconazole": {
   "kind": "document",
   "icon": "plan",
   "name": [
    "ข้อบ่งใช้ Posaconazole",
    "Posaconazole indication"
   ],
   "ask": [
    "ขอดูข้อบ่งใช้ของ Posaconazole",
    "May I see the indication for posaconazole?"
   ],
   "words": [
    "ข้อบ่งใช้",
    "ข้อบ่งชี้",
    "ทำไมต้องกินยา",
    "ทำไมได้ยา",
    "เชื้อรา",
    "indication",
    "fungal"
   ]
  },
  "Absolute Neutrophil Count": {
   "kind": "document",
   "icon": "blood",
   "name": [
    "นิวโทรฟิล ANC",
    "Neutrophil count (ANC)"
   ],
   "ask": [
    "ขอดูค่านิวโทรฟิล ANC",
    "May I see the neutrophil count (ANC)?"
   ],
   "words": [
    "นิวโทรฟิล",
    "ค่า anc",
    "ผล anc",
    "neutrophil",
    "เม็ดเลือดขาว",
    "ค่าเม็ดเลือดขาว",
    "white cell",
    "white blood cell",
    "cbc",
    "ความสมบูรณ์ของเม็ดเลือด",
    "ผลเลือด",
    "ผลตรวจเลือด",
    "ผลแล็บ",
    "ผลแลป",
    "ผลแลบ",
    "ค่าแล็บ",
    "blood test",
    "lab result"
   ]
  },
  "Previous Posaconazole Loading Dose": {
   "kind": "ask",
   "icon": "pill",
   "name": [
    "วิธีกินยาวันแรก",
    "First-day dose"
   ],
   "ask": [
    "วันแรกที่เริ่มยา กินยังไง",
    "How did you take it on the first day?"
   ],
   "words": [
    "วันแรก",
    "ตอนเริ่มยา",
    "เริ่มยา",
    "loading",
    "first day"
   ]
  },
  "Current Posaconazole Regimen": {
   "kind": "ask",
   "icon": "pill",
   "name": [
    "วิธีกินยาตอนนี้",
    "Current dose"
   ],
   "ask": [
    "ตอนนี้กิน Posaconazole ยังไง",
    "How do you take posaconazole now?"
   ],
   "words": [
    "posaconazole",
    "กินยายังไง",
    "กินยาอย่างไร",
    "กินยาวันละ",
    "how do you take",
    "กินยาอะไร",
    "กินยาไร",
    "กินยาอยู่",
    "กินยาตัวไหน",
    "กินยาไหม",
    "กินยาประจำ",
    "มียาประจำ",
    "ยาที่กิน",
    "ยาที่ใช้",
    "ยาประจำ",
    "ยากินประจำ",
    "ยาเดิม",
    "ใช้ยาอะไร",
    "ใช้ยาอยู่",
    "ใช้ยาไหม",
    "ทานยาอะไร",
    "ทานยาอยู่",
    "มียาอะไร",
    "ยาอะไรอยู่",
    "ยาอะไรบ้าง",
    "มียากิน",
    "ยาชื่ออะไร",
    "วันละกี่เม็ด",
    "ครั้งละกี่เม็ด",
    "กี่เม็ด",
    "กินยาครั้งละ",
    "ยาละลายลิ่มเลือด",
    "ยากันเลือดแข็ง",
    "ยาต้านการแข็งตัว",
    "current medication",
    "current medicine",
    "medication",
    "medicine",
    "taking any drug",
    "blood thinner",
    "anticoagulant",
    "ซื้อยา",
    "ยาแก้ปวด",
    "กินยาแก้ปวด",
    "พารา",
    "พาราเซตามอล",
    "ไอบูโพรเฟน",
    "แอสไพริน",
    "paracetamol",
    "ibuprofen",
    "aspirin",
    "nsaid",
    "painkiller",
    "กินยาความดัน",
    "ยาความดัน",
    "ยาลดความดัน",
    "blood pressure medicine",
    "bp medicine",
    "กินยาเบาหวาน",
    "ยาเบาหวาน",
    "ยาลดน้ำตาล",
    "อินซูลิน",
    "diabetes medicine",
    "insulin",
    "กินยาลดไขมัน",
    "กินยาไขมัน",
    "ยาลดไขมัน",
    "ยาไขมัน",
    "cholesterol medicine",
    "statin",
    "ยาอื่น",
    "ยาตัวอื่น",
    "ยาอย่างอื่น",
    "other medicine",
    "other medication",
    "anything else"
   ]
  },
  "Duration of Maintenance Treatment": {
   "kind": "ask",
   "icon": "time",
   "name": [
    "ระยะเวลาที่กินต่อเนื่อง",
    "Days on treatment"
   ],
   "ask": [
    "กินยาต่อเนื่องมากี่วันแล้ว",
    "How many days have you taken it?"
   ],
   "words": [
    "กินยาต่อเนื่อง",
    "กี่วันแล้ว",
    "how many days",
    "กินยามานาน",
    "กินยามากี่",
    "กินยานี้มานาน",
    "กินยานานแค่ไหน",
    "ใช้ยามานาน",
    "ใช้ยามากี่",
    "ใช้ยานานแค่ไหน",
    "been taking",
    "on this medicine"
   ]
  },
  "Planned Follow-up": {
   "kind": "ask",
   "icon": "time",
   "name": [
    "นัดครั้งหน้า",
    "Next visit"
   ],
   "ask": [
    "นัดครั้งหน้าอีกกี่วัน",
    "How many days until your next visit?"
   ],
   "words": [
    "นัดครั้งหน้า",
    "นัดครั้งต่อไป",
    "นัดหมอ",
    "หมอนัด",
    "นัดอีก",
    "นัดเมื่อ",
    "มีนัด",
    "วันนัด",
    "นัดติดตาม",
    "follow-up",
    "next visit",
    "next appointment"
   ]
  },
  "Swallowing Ability": {
   "kind": "ask",
   "icon": "pill",
   "name": [
    "การกลืนยาเม็ด",
    "Swallowing tablets"
   ],
   "ask": [
    "กลืนยาทั้งเม็ดได้ไหม",
    "Can you swallow whole tablets?"
   ],
   "words": [
    "กลืนยา",
    "กลืนเม็ด",
    "กลืนได้",
    "กลืน",
    "swallow"
   ]
  },
  "Oral Intake": {
   "kind": "ask",
   "icon": "food",
   "name": [
    "การกินอาหาร",
    "Eating"
   ],
   "ask": [
    "กินอาหารได้ดีไหม",
    "Are you eating well?"
   ],
   "words": [
    "กินอาหาร",
    "กินข้าว",
    "กินได้",
    "เบื่ออาหาร",
    "ทานอาหาร",
    "ทานข้าว",
    "อาหาร",
    "appetite",
    "eating"
   ]
  },
  "QTc": {
   "kind": "document",
   "icon": "heart",
   "name": [
    "ค่า QTc",
    "QTc"
   ],
   "ask": [
    "ขอดูค่า QTc",
    "May I see the QTc?"
   ],
   "words": [
    "qtc",
    "qt",
    "คลื่นไฟฟ้าหัวใจ",
    "คลื่นหัวใจ",
    "ecg",
    "ekg"
   ]
  },
  "Current Drug Interaction Assessment": {
   "kind": "document",
   "icon": "pill",
   "name": [
    "ผลประเมินยาตีกัน",
    "Interaction check"
   ],
   "ask": [
    "ขอดูผลประเมินยาตีกัน",
    "May I see the drug interaction check?"
   ],
   "words": [
    "ยาตีกัน",
    "ตีกัน",
    "ปฏิกิริยาระหว่างยา",
    "อันตรกิริยา",
    "interaction"
   ]
  },
  "Current Levothyroxine Dose": {
   "kind": "ask",
   "icon": "pill",
   "name": [
    "ขนาดยา Levothyroxine",
    "Levothyroxine dose"
   ],
   "ask": [
    "ตอนนี้กิน Levothyroxine วันละเท่าไร",
    "How much levothyroxine do you take each day?"
   ],
   "words": [
    "levothyroxine",
    "เลโวไทรอกซีน",
    "ยาไทรอยด์",
    "กินยาไทรอยด์",
    "กินยายังไง",
    "กินยาอย่างไร",
    "กินยาวันละ",
    "thyroid medicine",
    "how do you take",
    "กินยาอะไร",
    "กินยาไร",
    "กินยาอยู่",
    "กินยาตัวไหน",
    "กินยาไหม",
    "กินยาประจำ",
    "มียาประจำ",
    "ยาที่กิน",
    "ยาที่ใช้",
    "ยาประจำ",
    "ยากินประจำ",
    "ยาเดิม",
    "ใช้ยาอะไร",
    "ใช้ยาอยู่",
    "ใช้ยาไหม",
    "ทานยาอะไร",
    "ทานยาอยู่",
    "มียาอะไร",
    "ยาอะไรอยู่",
    "ยาอะไรบ้าง",
    "มียากิน",
    "ยาชื่ออะไร",
    "วันละกี่เม็ด",
    "ครั้งละกี่เม็ด",
    "กี่เม็ด",
    "กินยาครั้งละ",
    "ยาละลายลิ่มเลือด",
    "ยากันเลือดแข็ง",
    "ยาต้านการแข็งตัว",
    "current medication",
    "current medicine",
    "medication",
    "medicine",
    "taking any drug",
    "blood thinner",
    "anticoagulant"
   ]
  },
  "Duration of Current Dose": {
   "kind": "ask",
   "icon": "time",
   "name": [
    "ระยะเวลาที่กินขนาดนี้",
    "Time on this dose"
   ],
   "ask": [
    "กินขนาดนี้มานานแค่ไหน",
    "How long have you taken this dose?"
   ],
   "words": [
    "ขนาดนี้มานาน",
    "กินขนาดนี้",
    "ขนาดนี้",
    "this dose",
    "กินยามานาน",
    "กินยามากี่",
    "กินยานี้มานาน",
    "กินยานานแค่ไหน",
    "ใช้ยามานาน",
    "ใช้ยามากี่",
    "ใช้ยานานแค่ไหน",
    "been taking",
    "on this medicine"
   ]
  },
  "Current TSH": {
   "kind": "document",
   "icon": "blood",
   "name": [
    "TSH ล่าสุด",
    "Latest TSH"
   ],
   "ask": [
    "ขอดูค่า TSH ล่าสุด",
    "May I see the latest TSH?"
   ],
   "words": [
    "tsh",
    "tsh ล่าสุด",
    "latest tsh",
    "ไทรอยด์",
    "ค่าไทรอยด์",
    "thyroid",
    "ผลเลือด",
    "ผลตรวจเลือด",
    "ผลแล็บ",
    "ผลแลป",
    "ผลแลบ",
    "ค่าแล็บ",
    "blood test",
    "lab result"
   ]
  },
  "Laboratory TSH Reference Range": {
   "kind": "document",
   "icon": "blood",
   "name": [
    "ช่วงอ้างอิง TSH",
    "TSH reference range"
   ],
   "ask": [
    "ขอดูช่วงอ้างอิงของ TSH",
    "May I see the TSH reference range?"
   ],
   "words": [
    "ช่วงอ้างอิง",
    "ช่วงอ้างอิง tsh",
    "ช่วงอ้างอิงของ tsh",
    "ค่าปกติ",
    "ค่าปกติ tsh",
    "ค่าปกติของ tsh",
    "tsh reference range",
    "reference range",
    "normal range"
   ]
  },
  "Current Free T4": {
   "kind": "document",
   "icon": "blood",
   "name": [
    "Free T4 ล่าสุด",
    "Latest free T4"
   ],
   "ask": [
    "ขอดูค่า Free T4 ล่าสุด",
    "May I see the latest free T4?"
   ],
   "words": [
    "free t4",
    "free t4 ล่าสุด",
    "ft4",
    "latest free t4",
    "ไทรอยด์",
    "ค่าไทรอยด์",
    "thyroid",
    "ผลเลือด",
    "ผลตรวจเลือด",
    "ผลแล็บ",
    "ผลแลป",
    "ผลแลบ",
    "ค่าแล็บ",
    "blood test",
    "lab result"
   ]
  },
  "Laboratory Free T4 Reference Range": {
   "kind": "document",
   "icon": "blood",
   "name": [
    "ช่วงอ้างอิง Free T4",
    "Free T4 reference range"
   ],
   "ask": [
    "ขอดูช่วงอ้างอิงของ Free T4",
    "May I see the free T4 reference range?"
   ],
   "words": [
    "ช่วงอ้างอิง",
    "ช่วงอ้างอิง free t4",
    "ช่วงอ้างอิงของ free t4",
    "ค่าปกติ",
    "ค่าปกติ free t4",
    "ค่าปกติของ free t4",
    "free t4 reference range",
    "reference range",
    "normal range"
   ]
  },
  "Other Regular Medication": {
   "kind": "ask",
   "icon": "pill",
   "name": [
    "ยาประจำอื่น",
    "Other regular medicines"
   ],
   "ask": [
    "มียาอื่นที่กินประจำไหม",
    "Do you take any other regular medicines?"
   ],
   "words": [
    "กินยาอะไร",
    "กินยาไร",
    "กินยาอยู่",
    "กินยาตัวไหน",
    "กินยาไหม",
    "กินยาประจำ",
    "มียาประจำ",
    "ยาที่กิน",
    "ยาที่ใช้",
    "ยาประจำ",
    "ยากินประจำ",
    "ยาเดิม",
    "ใช้ยาอะไร",
    "ใช้ยาอยู่",
    "ใช้ยาไหม",
    "ทานยาอะไร",
    "ทานยาอยู่",
    "มียาอะไร",
    "ยาอะไรอยู่",
    "ยาอะไรบ้าง",
    "มียากิน",
    "ยาชื่ออะไร",
    "วันละกี่เม็ด",
    "ครั้งละกี่เม็ด",
    "กี่เม็ด",
    "กินยาวันละ",
    "กินยาครั้งละ",
    "ยาละลายลิ่มเลือด",
    "ยากันเลือดแข็ง",
    "ยาต้านการแข็งตัว",
    "current medication",
    "current medicine",
    "medication",
    "medicine",
    "taking any drug",
    "blood thinner",
    "anticoagulant",
    "ซื้อยา",
    "ยาแก้ปวด",
    "กินยาแก้ปวด",
    "พารา",
    "พาราเซตามอล",
    "ไอบูโพรเฟน",
    "แอสไพริน",
    "paracetamol",
    "ibuprofen",
    "aspirin",
    "nsaid",
    "painkiller",
    "กินยาความดัน",
    "ยาความดัน",
    "ยาลดความดัน",
    "blood pressure medicine",
    "bp medicine",
    "กินยาเบาหวาน",
    "ยาเบาหวาน",
    "ยาลดน้ำตาล",
    "อินซูลิน",
    "diabetes medicine",
    "insulin",
    "ยาอื่น",
    "ยาตัวอื่น",
    "ยาอย่างอื่น",
    "other medicine",
    "other medication",
    "anything else",
    "other regular medicine"
   ]
  },
  "Supply Duration": {
   "kind": "document",
   "icon": "plan",
   "name": [
    "จำนวนวันที่จ่ายยา",
    "Days of supply"
   ],
   "ask": [
    "ขอดูจำนวนวันที่จ่ายยา",
    "May I see how many days are supplied?"
   ],
   "words": [
    "จ่ายยากี่วัน",
    "จ่ายกี่วัน",
    "ได้ยากี่วัน",
    "จำนวนวัน",
    "จำนวนวันที่จ่าย",
    "days supply",
    "days are supplied",
    "supply"
   ]
  },
  "Treatment Indication": {
   "kind": "document",
   "icon": "plan",
   "name": [
    "ข้อบ่งใช้",
    "Indication"
   ],
   "ask": [
    "ขอดูข้อบ่งใช้ของยา",
    "May I see the indication?"
   ],
   "words": [
    "ข้อบ่งใช้",
    "ข้อบ่งชี้",
    "รักษาโรคอะไร",
    "ทำไมต้องกินยา",
    "indication"
   ]
  },
  "Previous Methotrexate Regimen": {
   "kind": "ask",
   "icon": "pill",
   "name": [
    "วิธีกิน Methotrexate",
    "Methotrexate use"
   ],
   "ask": [
    "ที่ผ่านมากิน Methotrexate ยังไง",
    "How have you been taking methotrexate?"
   ],
   "words": [
    "methotrexate",
    "mtx",
    "กินยายังไง",
    "กินยาอย่างไร",
    "กินยาวันไหน",
    "how do you take",
    "กินยาอะไร",
    "กินยาไร",
    "กินยาอยู่",
    "กินยาตัวไหน",
    "กินยาไหม",
    "กินยาประจำ",
    "มียาประจำ",
    "ยาที่กิน",
    "ยาที่ใช้",
    "ยาประจำ",
    "ยากินประจำ",
    "ยาเดิม",
    "ใช้ยาอะไร",
    "ใช้ยาอยู่",
    "ใช้ยาไหม",
    "ทานยาอะไร",
    "ทานยาอยู่",
    "มียาอะไร",
    "ยาอะไรอยู่",
    "ยาอะไรบ้าง",
    "มียากิน",
    "ยาชื่ออะไร",
    "วันละกี่เม็ด",
    "ครั้งละกี่เม็ด",
    "กี่เม็ด",
    "กินยาวันละ",
    "กินยาครั้งละ",
    "ยาละลายลิ่มเลือด",
    "ยากันเลือดแข็ง",
    "ยาต้านการแข็งตัว",
    "current medication",
    "current medicine",
    "medication",
    "medicine",
    "taking any drug",
    "blood thinner",
    "anticoagulant"
   ]
  },
  "Previous Folic Acid Regimen": {
   "kind": "ask",
   "icon": "pill",
   "name": [
    "วิธีกิน Folic Acid",
    "Folic acid use"
   ],
   "ask": [
    "ที่ผ่านมากิน Folic Acid ยังไง",
    "How have you been taking folic acid?"
   ],
   "words": [
    "folic",
    "โฟลิก",
    "โฟลิค",
    "กินยายังไง",
    "กินยาอย่างไร",
    "กินยาวันไหน",
    "how do you take",
    "กินยาอะไร",
    "กินยาไร",
    "กินยาอยู่",
    "กินยาตัวไหน",
    "กินยาไหม",
    "กินยาประจำ",
    "มียาประจำ",
    "ยาที่กิน",
    "ยาที่ใช้",
    "ยาประจำ",
    "ยากินประจำ",
    "ยาเดิม",
    "ใช้ยาอะไร",
    "ใช้ยาอยู่",
    "ใช้ยาไหม",
    "ทานยาอะไร",
    "ทานยาอยู่",
    "มียาอะไร",
    "ยาอะไรอยู่",
    "ยาอะไรบ้าง",
    "มียากิน",
    "ยาชื่ออะไร",
    "วันละกี่เม็ด",
    "ครั้งละกี่เม็ด",
    "กี่เม็ด",
    "กินยาวันละ",
    "กินยาครั้งละ",
    "ยาละลายลิ่มเลือด",
    "ยากันเลือดแข็ง",
    "ยาต้านการแข็งตัว",
    "current medication",
    "current medicine",
    "medication",
    "medicine",
    "taking any drug",
    "blood thinner",
    "anticoagulant"
   ]
  },
  "Duration of Current Regimen": {
   "kind": "ask",
   "icon": "time",
   "name": [
    "ระยะเวลาที่ใช้ยาแบบนี้",
    "Time on this regimen"
   ],
   "ask": [
    "ใช้ยาแบบนี้มานานแค่ไหน",
    "How long have you taken them this way?"
   ],
   "words": [
    "ใช้ยาแบบนี้",
    "กินแบบนี้",
    "แบบนี้มานาน",
    "this way",
    "กินยามานาน",
    "กินยามากี่",
    "กินยานี้มานาน",
    "กินยานานแค่ไหน",
    "ใช้ยามานาน",
    "ใช้ยามากี่",
    "ใช้ยานานแค่ไหน",
    "been taking",
    "on this medicine"
   ]
  },
  "Documented Plan at Current Visit": {
   "kind": "document",
   "icon": "plan",
   "name": [
    "แผนการรักษาครั้งนี้",
    "Plan for this visit"
   ],
   "ask": [
    "ขอดูแผนการรักษาครั้งนี้",
    "May I see the plan for this visit?"
   ],
   "words": [
    "แผนการรักษา",
    "แผนวันนี้",
    "แผนครั้งนี้",
    "หมอสั่งอะไร",
    "หมอให้ทำอะไร",
    "treatment plan",
    "plan for this visit"
   ]
  },
  "Hemoglobin": {
   "kind": "document",
   "icon": "blood",
   "name": [
    "ฮีโมโกลบิน",
    "Hemoglobin"
   ],
   "ask": [
    "ขอดูค่าฮีโมโกลบิน",
    "May I see the hemoglobin result?"
   ],
   "words": [
    "ฮีโมโกลบิน",
    "เลือดจาง",
    "โลหิตจาง",
    "hemoglobin",
    "anemia",
    "cbc",
    "ความสมบูรณ์ของเม็ดเลือด",
    "ผลเลือด",
    "ผลตรวจเลือด",
    "ผลแล็บ",
    "ผลแลป",
    "ผลแลบ",
    "ค่าแล็บ",
    "blood test",
    "lab result"
   ]
  },
  "Platelet Count": {
   "kind": "document",
   "icon": "blood",
   "name": [
    "เกล็ดเลือด",
    "Platelets"
   ],
   "ask": [
    "ขอดูค่าเกล็ดเลือด",
    "May I see the platelet count?"
   ],
   "words": [
    "เกล็ดเลือด",
    "เกร็ดเลือด",
    "platelet",
    "cbc",
    "ความสมบูรณ์ของเม็ดเลือด",
    "ผลเลือด",
    "ผลตรวจเลือด",
    "ผลแล็บ",
    "ผลแลป",
    "ผลแลบ",
    "ค่าแล็บ",
    "blood test",
    "lab result"
   ]
  },
  "Chronic Diagnosis": {
   "kind": "ask",
   "icon": "history",
   "name": [
    "โรคประจำตัว",
    "Long-term conditions"
   ],
   "ask": [
    "มีโรคประจำตัวอะไรไหม",
    "Do you have any long-term conditions?"
   ],
   "words": [
    "โรคประจำตัว",
    "ประวัติโรค",
    "ประวัติเจ็บป่วย",
    "ประวัติการเจ็บป่วย",
    "เคยป่วย",
    "เคยเป็นอะไร",
    "เคยเป็นโรค",
    "มีโรคอะไร",
    "เป็นโรคอะไร",
    "โรคความดัน",
    "เป็นความดัน",
    "ความดันสูงไหม",
    "เบาหวาน",
    "เป็นเบาหวาน",
    "โรคเบาหวาน",
    "โรคไต",
    "โรคหัวใจ",
    "โรคตับ",
    "โรคกระเพาะ",
    "แผลในกระเพาะ",
    "medical condition",
    "long-term condition",
    "medical history",
    "past history",
    "underlying",
    "chronic disease",
    "diabetes",
    "hypertension",
    "high blood pressure",
    "kidney disease",
    "heart disease",
    "liver disease",
    "stomach ulcer",
    "peptic ulcer",
    "ไขมันในเลือด",
    "ไขมันสูง",
    "high cholesterol"
   ]
  },
  "Current Statin": {
   "kind": "ask",
   "icon": "pill",
   "name": [
    "ยาไขมันที่กินอยู่",
    "Current statin"
   ],
   "ask": [
    "ตอนนี้กินยาลดไขมันอะไรอยู่",
    "Which cholesterol medicine do you take now?"
   ],
   "words": [
    "simvastatin",
    "กินยาลดไขมัน",
    "กินยาไขมัน",
    "ยาลดไขมัน",
    "ยาไขมัน",
    "cholesterol medicine",
    "statin",
    "กินยาอะไร",
    "กินยาไร",
    "กินยาอยู่",
    "กินยาตัวไหน",
    "กินยาไหม",
    "กินยาประจำ",
    "มียาประจำ",
    "ยาที่กิน",
    "ยาที่ใช้",
    "ยาประจำ",
    "ยากินประจำ",
    "ยาเดิม",
    "ใช้ยาอะไร",
    "ใช้ยาอยู่",
    "ใช้ยาไหม",
    "ทานยาอะไร",
    "ทานยาอยู่",
    "มียาอะไร",
    "ยาอะไรอยู่",
    "ยาอะไรบ้าง",
    "มียากิน",
    "ยาชื่ออะไร",
    "วันละกี่เม็ด",
    "ครั้งละกี่เม็ด",
    "กี่เม็ด",
    "กินยาวันละ",
    "กินยาครั้งละ",
    "ยาละลายลิ่มเลือด",
    "ยากันเลือดแข็ง",
    "ยาต้านการแข็งตัว",
    "current medication",
    "current medicine",
    "medication",
    "medicine",
    "taking any drug",
    "blood thinner",
    "anticoagulant"
   ]
  },
  "Duration of Statin Therapy": {
   "kind": "ask",
   "icon": "time",
   "name": [
    "ระยะเวลาที่กินยาไขมัน",
    "Time on statin"
   ],
   "ask": [
    "กินยาลดไขมันมานานแค่ไหน",
    "How long have you taken the cholesterol medicine?"
   ],
   "words": [
    "ยาลดไขมันมานาน",
    "กินยาลดไขมันมานาน",
    "ยาไขมันมานาน",
    "กินยาไขมันมานาน",
    "how long have you taken",
    "กินยามานาน",
    "กินยามากี่",
    "กินยานี้มานาน",
    "กินยานานแค่ไหน",
    "ใช้ยามานาน",
    "ใช้ยามากี่",
    "ใช้ยานานแค่ไหน",
    "been taking",
    "on this medicine"
   ]
  },
  "New Medication from Another Clinic": {
   "kind": "ask",
   "icon": "pill",
   "name": [
    "ยาใหม่จากคลินิกอื่น",
    "New medicine from another clinic"
   ],
   "ask": [
    "ได้ยาใหม่จากคลินิกอื่นมาไหม",
    "Did another clinic give you a new medicine?"
   ],
   "words": [
    "ยาใหม่",
    "ได้ยาใหม่",
    "ยาอะไรมาใหม่",
    "ได้ยาอะไรมา",
    "ยาอะไรเพิ่ม",
    "คลินิกอื่น",
    "ที่อื่น",
    "ใบสั่งยาอีก",
    "clarithromycin",
    "คลาริโทรมัยซิน",
    "new medicine",
    "another clinic",
    "ยาปฏิชีวนะ",
    "กินยาปฏิชีวนะ",
    "ได้ยาปฏิชีวนะ",
    "ยาฆ่าเชื้อ",
    "กินยาฆ่าเชื้อ",
    "ยาแก้อักเสบ",
    "กินยาแก้อักเสบ",
    "antibiotic",
    "ยาอื่น",
    "ยาตัวอื่น",
    "ยาอย่างอื่น",
    "other medicine",
    "other medication",
    "anything else"
   ]
  },
  "New Medication Start Date": {
   "kind": "ask",
   "icon": "time",
   "name": [
    "วันเริ่มยาใหม่",
    "New medicine start date"
   ],
   "ask": [
    "ยาใหม่เริ่มกินวันไหน",
    "When do you start the new medicine?"
   ],
   "words": [
    "เริ่มกินวันไหน",
    "ยาใหม่เริ่ม",
    "เริ่มยาใหม่",
    "เริ่มกินเมื่อ",
    "เริ่มยาวัน",
    "เริ่มยาเมื่อ",
    "start date",
    "start the new medicine"
   ]
  },
  "Clarithromycin Exposure": {
   "kind": "ask",
   "icon": "pill",
   "name": [
    "สถานะยา Clarithromycin",
    "Clarithromycin status"
   ],
   "ask": [
    "กิน Clarithromycin ไปหรือยัง",
    "Have you taken any clarithromycin yet?"
   ],
   "words": [
    "clarithromycin",
    "clarithromycin ไปหรือยัง",
    "เริ่มกินยาใหม่",
    "กินยาใหม่หรือยัง",
    "กินไปหรือยัง",
    "กินหรือยัง",
    "เริ่มกินหรือยัง",
    "เริ่มกินแล้ว",
    "กินไปแล้ว",
    "any clarithromycin yet",
    "taken it yet",
    "started it"
   ]
  },
  "LDL Cholesterol": {
   "kind": "document",
   "icon": "blood",
   "name": [
    "ไขมัน LDL",
    "LDL cholesterol"
   ],
   "ask": [
    "ขอดูค่าไขมัน LDL",
    "May I see the LDL cholesterol result?"
   ],
   "words": [
    "ldl",
    "ค่าไขมัน",
    "ไขมัน ldl",
    "ผลไขมัน",
    "คอเลสเตอรอล",
    "cholesterol",
    "ผลเลือด",
    "ผลตรวจเลือด",
    "ผลแล็บ",
    "ผลแลป",
    "ผลแลบ",
    "ค่าแล็บ",
    "blood test",
    "lab result"
   ]
  },
  "Current Muscle Symptoms": {
   "kind": "ask",
   "icon": "symptom",
   "name": [
    "อาการกล้ามเนื้อ",
    "Muscle symptoms"
   ],
   "ask": [
    "มีปวดกล้ามเนื้อ อ่อนแรง หรือปัสสาวะสีเข้มไหม",
    "Any muscle pain, weakness or dark urine?"
   ],
   "words": [
    "ปวดกล้ามเนื้อ",
    "กล้ามเนื้อ",
    "ปวดเมื่อย",
    "อ่อนแรง",
    "ปัสสาวะสีเข้ม",
    "ฉี่สีเข้ม",
    "muscle",
    "weakness",
    "dark urine",
    "อาการ",
    "มีอาการ",
    "มีอาการอะไร",
    "อาการเป็นยังไง",
    "อาการเป็นอย่างไร",
    "symptom",
    "symptoms"
   ]
  },
  "Setting": {
   "kind": "document",
   "icon": "place",
   "name": [
    "สถานที่",
    "Setting"
   ],
   "ask": [
    "ขอดูว่าเคสนี้อยู่ที่ไหน",
    "May I see where this case takes place?"
   ],
   "words": [
    "สถานที่",
    "แผนกไหน",
    "แผนก",
    "อยู่ที่ไหน",
    "คลินิกไหน",
    "setting",
    "takes place",
    "which clinic"
   ]
  },
  "Number of scenarios": {
   "kind": "document",
   "icon": "place",
   "name": [
    "จำนวนสถานการณ์",
    "Number of scenarios"
   ],
   "ask": [
    "ขอดูว่ามีกี่สถานการณ์",
    "May I see how many scenarios there are?"
   ],
   "words": [
    "กี่สถานการณ์",
    "จำนวนสถานการณ์",
    "กี่ข้อ",
    "how many scenarios"
   ]
  },
  "Calculation tools": {
   "kind": "document",
   "icon": "other",
   "name": [
    "เครื่องมือคำนวณ",
    "Calculation tools"
   ],
   "ask": [
    "ขอดูว่าใช้เครื่องมืออะไรได้",
    "May I see which tools are allowed?"
   ],
   "words": [
    "เครื่องมือ",
    "เครื่องคิดเลข",
    "calculator",
    "tools"
   ]
  },
  "Safety focus": {
   "kind": "document",
   "icon": "plan",
   "name": [
    "จุดเน้นความปลอดภัย",
    "Safety focus"
   ],
   "ask": [
    "ขอดูจุดเน้นความปลอดภัย",
    "May I see the safety focus?"
   ],
   "words": [
    "ความปลอดภัย",
    "จุดเน้น",
    "safety"
   ]
  },
  "Assessment framework": {
   "kind": "document",
   "icon": "plan",
   "name": [
    "กรอบการประเมิน",
    "Assessment framework"
   ],
   "ask": [
    "ขอดูกรอบการประเมิน",
    "May I see the assessment framework?"
   ],
   "words": [
    "กรอบการประเมิน",
    "กรอบ",
    "framework",
    "soap"
   ]
  },
  "Clinical considerations": {
   "kind": "document",
   "icon": "plan",
   "name": [
    "ประเด็นที่ต้องพิจารณา",
    "Points to consider"
   ],
   "ask": [
    "ขอดูประเด็นที่ต้องพิจารณา",
    "May I see the points to consider?"
   ],
   "words": [
    "พิจารณา",
    "ประเด็น",
    "consider"
   ]
  },
  "Communication approach": {
   "kind": "document",
   "icon": "plan",
   "name": [
    "แนวทางการสื่อสาร",
    "Communication approach"
   ],
   "ask": [
    "ขอดูแนวทางการสื่อสาร",
    "May I see the communication approach?"
   ],
   "words": [
    "สื่อสาร",
    "แนวทางการสื่อสาร",
    "communication"
   ]
  },
  "Assessment focus": {
   "kind": "document",
   "icon": "plan",
   "name": [
    "เรื่องที่ประเมิน",
    "Assessment focus"
   ],
   "ask": [
    "ขอดูว่าประเมินเรื่องอะไร",
    "May I see what is assessed?"
   ],
   "words": [
    "ประเมินเรื่อง",
    "เรื่องที่ประเมิน",
    "assessment focus",
    "what is assessed"
   ]
  },
  "Scenarios": {
   "kind": "document",
   "icon": "plan",
   "name": [
    "สถานการณ์",
    "Scenarios"
   ],
   "ask": [
    "ขอดูว่ามีสถานการณ์อะไรบ้าง",
    "May I see the scenarios?"
   ],
   "words": [
    "สถานการณ์",
    "กี่สถานการณ์",
    "กี่ข้อ",
    "scenario"
   ]
  },
  "Assessment": {
   "kind": "document",
   "icon": "plan",
   "name": [
    "รูปแบบคำถาม",
    "Question format"
   ],
   "ask": [
    "ขอดูรูปแบบคำถาม",
    "May I see the question format?"
   ],
   "words": [
    "รูปแบบคำถาม",
    "กี่ตัวเลือก",
    "question format",
    "how many options"
   ]
  },
  "Alcohol Consumption History": {
   "kind": "ask",
   "icon": "life",
   "name": [
    "ประวัติดื่มแอลกอฮอล์",
    "Alcohol history"
   ],
   "ask": [
    "ปกติดื่มแอลกอฮอล์แค่ไหน",
    "How much alcohol do you usually drink?"
   ],
   "words": [
    "แอลกอฮอล์",
    "ดื่มแอลกอฮอล์",
    "เหล้า",
    "ดื่มเหล้า",
    "กินเหล้า",
    "เบียร์",
    "สุรา",
    "ดื่มสุรา",
    "ดื่มวันละ",
    "ดื่มบ่อย",
    "ดื่มทุกวัน",
    "ดื่มมากแค่ไหน",
    "how much do you drink",
    "do you drink",
    "alcohol",
    "ปกติดื่ม",
    "ดื่มหนัก",
    "ดื่มเยอะ",
    "ดื่มแค่ไหน",
    "ดื่มมานาน",
    "usually drink",
    "how much alcohol"
   ]
  },
  "Recent Alcohol Consumption": {
   "kind": "ask",
   "icon": "life",
   "name": [
    "การดื่มช่วงล่าสุด",
    "Recent drinking"
   ],
   "ask": [
    "ช่วงนี้ยังดื่มเท่าเดิมไหม",
    "Has your drinking changed lately?"
   ],
   "words": [
    "ช่วงนี้ดื่ม",
    "ช่วงนี้ยังดื่ม",
    "ยังดื่ม",
    "ดื่มเท่าเดิม",
    "ดื่มล่าสุด",
    "ดื่มครั้งล่าสุด",
    "ดื่มครั้งสุดท้าย",
    "ดื่มน้อยลง",
    "ลดดื่ม",
    "หยุดดื่ม",
    "last drink",
    "drinking changed",
    "stop drinking"
   ]
  },
  "Previous Withdrawal Complication": {
   "kind": "ask",
   "icon": "history",
   "name": [
    "อาการหลังหยุดดื่มครั้งก่อน",
    "Past withdrawal problem"
   ],
   "ask": [
    "เคยหยุดดื่มแล้วมีอาการหนักไหม",
    "Have you been very unwell after stopping alcohol before?"
   ],
   "words": [
    "หยุดดื่มแล้ว",
    "เคยหยุดดื่ม",
    "เคยเลิกเหล้า",
    "เลิกเหล้า",
    "ถอนเหล้า",
    "เคยชัก",
    "ชัก",
    "withdrawal",
    "stopping alcohol",
    "seizure"
   ]
  },
  "Mental Status": {
   "kind": "measure",
   "icon": "brain",
   "name": [
    "ความรู้สึกตัว",
    "Mental status"
   ],
   "ask": [
    "ขอประเมินความรู้สึกตัว",
    "May I check the mental status?"
   ],
   "words": [
    "ความรู้สึกตัว",
    "รู้สึกตัว",
    "รู้ตัว",
    "สับสน",
    "alert",
    "confus",
    "mental status",
    "oriented"
   ]
  },
  "Blood Alcohol Concentration": {
   "kind": "document",
   "icon": "blood",
   "name": [
    "แอลกอฮอล์ในเลือด",
    "Blood alcohol"
   ],
   "ask": [
    "ขอดูผลแอลกอฮอล์ในเลือด",
    "May I see the blood alcohol result?"
   ],
   "words": [
    "แอลกอฮอล์ในเลือด",
    "blood alcohol",
    "ผลเลือด",
    "ผลตรวจเลือด",
    "ผลแล็บ",
    "ผลแลป",
    "ผลแลบ",
    "ค่าแล็บ",
    "blood test",
    "lab result"
   ]
  },
  "INR": {
   "kind": "document",
   "icon": "blood",
   "name": [
    "ค่า INR",
    "INR"
   ],
   "ask": [
    "ขอดูค่า INR",
    "May I see the INR result?"
   ],
   "words": [
    "inr",
    "การแข็งตัวของเลือด",
    "เลือดแข็งตัว",
    "clotting",
    "ผลเลือด",
    "ผลตรวจเลือด",
    "ผลแล็บ",
    "ผลแลป",
    "ผลแลบ",
    "ค่าแล็บ",
    "blood test",
    "lab result"
   ]
  },
  "Onset": {
   "kind": "ask",
   "icon": "time",
   "name": [
    "เวลาที่เริ่มเป็น",
    "Onset"
   ],
   "ask": [
    "เริ่มเป็นตั้งแต่เมื่อไร",
    "When did it start?"
   ],
   "words": [
    "เป็นมานาน",
    "เป็นมานานแค่ไหน",
    "เป็นมานานเท่าไร",
    "เป็นมากี่วัน",
    "เป็นมากี่เดือน",
    "เป็นมากี่",
    "เป็นมาตั้งแต่",
    "กี่วันแล้ว",
    "นานแค่ไหน",
    "นานหรือยัง",
    "มานานเท่าไร",
    "มากี่ชั่วโมง",
    "มากี่วัน",
    "มากี่สัปดาห์",
    "มากี่อาทิตย์",
    "มากี่เดือน",
    "มากี่ปี",
    "ตั้งแต่เมื่อ",
    "เริ่มเมื่อ",
    "เริ่มตั้งแต่",
    "เริ่มเป็น",
    "เริ่มมีอาการ",
    "how long",
    "since when",
    "when did it start",
    "เริ่มถ่าย",
    "ถ่ายมากี่วัน",
    "ถ่ายมากี่ชั่วโมง",
    "ถ่ายมานาน",
    "กินอะไรมา",
    "ไปกินอะไร",
    "อาหารริมทาง",
    "what did you eat"
   ]
  },
  "Stool": {
   "kind": "ask",
   "icon": "symptom",
   "name": [
    "ลักษณะอุจจาระ",
    "Stool"
   ],
   "ask": [
    "ถ่ายเป็นยังไง กี่ครั้ง มีมูกเลือดไหม",
    "What is your stool like, how many times, and any blood or mucus?"
   ],
   "words": [
    "ถ่ายกี่ครั้ง",
    "ถ่ายมากี่ครั้ง",
    "ถ่ายไปกี่",
    "ถ่ายเป็น",
    "ถ่ายเหลว",
    "ถ่ายบ่อย",
    "ถ่ายยังไง",
    "ท้องเสีย",
    "อุจจาระ",
    "มูก",
    "มูกเลือด",
    "เลือดปน",
    "ปวดท้อง",
    "ปวดบิด",
    "กี่ครั้ง",
    "stool",
    "diarrhea",
    "bloody",
    "mucus",
    "อาการ",
    "มีอาการ",
    "มีอาการอะไร",
    "อาการเป็นยังไง",
    "อาการเป็นอย่างไร",
    "symptom",
    "symptoms"
   ]
  },
  "Temperature": {
   "kind": "measure",
   "icon": "thermo",
   "name": [
    "อุณหภูมิ",
    "Temperature"
   ],
   "ask": [
    "ขอวัดไข้",
    "May I check the temperature?"
   ],
   "words": [
    "มีไข้",
    "เป็นไข้",
    "วัดไข้",
    "ไข้ไหม",
    "ไข้สูง",
    "ไข้กี่",
    "ไข้เท่า",
    "ไข้ขึ้น",
    "ตัวร้อน",
    "อุณหภูมิ",
    "temperature",
    "fever",
    "สัญญาณชีพ",
    "vital sign",
    "vitals"
   ]
  },
  "Pregnancy": {
   "kind": "ask",
   "icon": "pregnant",
   "name": [
    "ตั้งครรภ์",
    "Pregnancy"
   ],
   "ask": [
    "ตั้งครรภ์อยู่ไหม กี่สัปดาห์แล้ว",
    "Are you pregnant, and how many weeks?"
   ],
   "words": [
    "ตั้งครรภ์",
    "ตั้งท้อง",
    "ท้องไหม",
    "ท้องอยู่",
    "ท้องหรือ",
    "ท้องรึ",
    "ท้องกี่",
    "มีครรภ์",
    "อายุครรภ์",
    "pregnant",
    "pregnancy",
    "กี่สัปดาห์",
    "ท้องแรก",
    "gestational",
    "how many weeks"
   ]
  },
  "Drug Allergy": {
   "kind": "ask",
   "icon": "allergy",
   "name": [
    "แพ้ยา",
    "Drug allergy"
   ],
   "ask": [
    "แพ้ยาอะไรไหม",
    "Any drug allergies?"
   ],
   "words": [
    "แพ้ยา",
    "แพ้อะไร",
    "เคยแพ้",
    "ประวัติแพ้",
    "ประวัติการแพ้",
    "อาการแพ้",
    "แพ้ไหม",
    "drug allergy",
    "allergy",
    "allergies",
    "allergic"
   ]
  },
  "Symptom Frequency": {
   "kind": "ask",
   "icon": "time",
   "name": [
    "ความถี่ของอาการ",
    "How often it happens"
   ],
   "ask": [
    "เป็นบ่อยแค่ไหน และเป็นมานานเท่าไร",
    "How often does it happen, and for how long?"
   ],
   "words": [
    "บ่อยแค่ไหน",
    "เป็นบ่อย",
    "บ่อยไหม",
    "กี่วันต่อสัปดาห์",
    "สัปดาห์ละกี่",
    "อาทิตย์ละกี่",
    "ถี่แค่ไหน",
    "how often",
    "how many days a week",
    "เป็นมานาน",
    "เป็นมานานแค่ไหน",
    "เป็นมานานเท่าไร",
    "เป็นมากี่วัน",
    "เป็นมากี่เดือน",
    "เป็นมากี่",
    "เป็นมาตั้งแต่",
    "กี่วันแล้ว",
    "นานแค่ไหน",
    "นานหรือยัง",
    "มานานเท่าไร",
    "มากี่ชั่วโมง",
    "มากี่วัน",
    "มากี่สัปดาห์",
    "มากี่อาทิตย์",
    "มากี่เดือน",
    "มากี่ปี",
    "ตั้งแต่เมื่อ",
    "เริ่มเมื่อ",
    "เริ่มตั้งแต่",
    "เริ่มเป็น",
    "เริ่มมีอาการ",
    "how long",
    "since when",
    "when did it start"
   ]
  },
  "Impact": {
   "kind": "ask",
   "icon": "life",
   "name": [
    "ผลต่อชีวิตประจำวัน",
    "Effect on daily life"
   ],
   "ask": [
    "อาการรบกวนการนอนหรือการทำงานไหม",
    "Does it affect your sleep or work?"
   ],
   "words": [
    "รบกวน",
    "กระทบ",
    "การนอน",
    "นอนหลับ",
    "หลับไหม",
    "นอนไม่หลับ",
    "การทำงาน",
    "รบกวนการนอน",
    "รบกวนการทำงาน",
    "ชีวิตประจำวัน",
    "sleep",
    "affect",
    "daily life"
   ]
  },
  "Asthma Symptoms": {
   "kind": "ask",
   "icon": "lungs",
   "name": [
    "อาการหอบหืด",
    "Asthma symptoms"
   ],
   "ask": [
    "มีหายใจเสียงหวีดหรือไอกลางคืนไหม",
    "Any wheezing or cough at night?"
   ],
   "words": [
    "หวีด",
    "เสียงหวีด",
    "หายใจเสียงหวีด",
    "ไอกลางคืน",
    "หอบ",
    "หืด",
    "หอบหืด",
    "ไอไหม",
    "มีไอ",
    "wheez",
    "cough",
    "asthma"
   ]
  },
  "Occupation": {
   "kind": "ask",
   "icon": "life",
   "name": [
    "อาชีพ",
    "Occupation"
   ],
   "ask": [
    "ทำงานอะไร",
    "What do you do for work?"
   ],
   "words": [
    "อาชีพ",
    "ทำงานอะไร",
    "ทำงานที่ไหน",
    "ทำอาชีพ",
    "ขับรถ",
    "occupation",
    "your job",
    "for work",
    "where do you work",
    "drive"
   ]
  },
  "Day of Illness": {
   "kind": "ask",
   "icon": "time",
   "name": [
    "วันที่ป่วย",
    "Day of illness"
   ],
   "ask": [
    "เป็นไข้มากี่วันแล้ว",
    "How many days have you had the fever?"
   ],
   "words": [
    "เป็นไข้มากี่วัน",
    "มีไข้มากี่วัน",
    "ป่วยมากี่วัน",
    "ไข้มากี่วัน",
    "ไข้กี่วัน",
    "วันที่เท่าไร",
    "how many days",
    "เป็นมานาน",
    "เป็นมานานแค่ไหน",
    "เป็นมานานเท่าไร",
    "เป็นมากี่วัน",
    "เป็นมากี่เดือน",
    "เป็นมากี่",
    "เป็นมาตั้งแต่",
    "กี่วันแล้ว",
    "นานแค่ไหน",
    "นานหรือยัง",
    "มานานเท่าไร",
    "มากี่ชั่วโมง",
    "มากี่วัน",
    "มากี่สัปดาห์",
    "มากี่อาทิตย์",
    "มากี่เดือน",
    "มากี่ปี",
    "ตั้งแต่เมื่อ",
    "เริ่มเมื่อ",
    "เริ่มตั้งแต่",
    "เริ่มเป็น",
    "เริ่มมีอาการ",
    "how long",
    "since when",
    "when did it start"
   ]
  },
  "NS1 Antigen": {
   "kind": "document",
   "icon": "blood",
   "name": [
    "ผล NS1",
    "NS1 test"
   ],
   "ask": [
    "ขอดูผล NS1",
    "May I see the NS1 result?"
   ],
   "words": [
    "ns1",
    "ไข้เลือดออก",
    "ตรวจไข้เลือดออก",
    "dengue",
    "ผลเลือด",
    "ผลตรวจเลือด",
    "ผลแล็บ",
    "ผลแลป",
    "ผลแลบ",
    "ค่าแล็บ",
    "blood test",
    "lab result"
   ]
  },
  "Hematocrit": {
   "kind": "document",
   "icon": "blood",
   "name": [
    "ฮีมาโตคริต",
    "Hematocrit"
   ],
   "ask": [
    "ขอดูค่าฮีมาโตคริต",
    "May I see the hematocrit result?"
   ],
   "words": [
    "ฮีมาโตคริต",
    "ความเข้มข้นเลือด",
    "ความเข้มข้นของเลือด",
    "hematocrit",
    "hct",
    "cbc",
    "ความสมบูรณ์ของเม็ดเลือด",
    "ผลเลือด",
    "ผลตรวจเลือด",
    "ผลแล็บ",
    "ผลแลป",
    "ผลแลบ",
    "ค่าแล็บ",
    "blood test",
    "lab result"
   ]
  },
  "Warning Signs": {
   "kind": "ask",
   "icon": "symptom",
   "name": [
    "อาการเตือน",
    "Warning signs"
   ],
   "ask": [
    "ตอนนี้มีอาการเตือนอันตรายไหม",
    "Any warning signs now?"
   ],
   "words": [
    "อาการเตือน",
    "อาการอันตราย",
    "สัญญาณอันตราย",
    "สัญญาณเตือน",
    "อาการผิดปกติ",
    "เลือดออก",
    "อาเจียน",
    "คลื่นไส้",
    "ปวดท้อง",
    "warning sign",
    "bleed",
    "bleeding",
    "vomit",
    "vomiting",
    "nausea",
    "stomach pain",
    "abdominal pain"
   ]
  },
  "Cold Tablet": {
   "kind": "document",
   "icon": "pill",
   "name": [
    "แผงยาแก้หวัด",
    "Cold tablet pack"
   ],
   "ask": [
    "ขอดูแผงยาแก้หวัดที่กินอยู่",
    "May I see the cold tablet pack?"
   ],
   "words": [
    "ยาแก้หวัด",
    "กินยาแก้หวัด",
    "ยาหวัด",
    "เป็นหวัด",
    "แผงยา",
    "ดูแผง",
    "ซื้อยา",
    "ซื้อยากิน",
    "cold tablet",
    "cold medicine",
    "ยาอื่น",
    "ยาตัวอื่น",
    "ยาอย่างอื่น",
    "other medicine",
    "other medication",
    "anything else"
   ]
  },
  "Alcohol": {
   "kind": "ask",
   "icon": "life",
   "name": [
    "ดื่มแอลกอฮอล์",
    "Alcohol"
   ],
   "ask": [
    "ดื่มแอลกอฮอล์ไหม",
    "Do you drink alcohol?"
   ],
   "words": [
    "แอลกอฮอล์",
    "ดื่มแอลกอฮอล์",
    "เหล้า",
    "ดื่มเหล้า",
    "กินเหล้า",
    "เบียร์",
    "สุรา",
    "ดื่มสุรา",
    "ดื่มวันละ",
    "ดื่มบ่อย",
    "ดื่มทุกวัน",
    "ดื่มมากแค่ไหน",
    "how much do you drink",
    "do you drink",
    "alcohol",
    "drink"
   ]
  },
  "Symptoms": {
   "kind": "ask",
   "icon": "symptom",
   "name": [
    "อาการ",
    "Symptoms"
   ],
   "ask": [
    "มีอาการอะไรบ้าง เป็นมากี่วันแล้ว",
    "What symptoms do you have, and for how many days?"
   ],
   "words": [
    "อาการ",
    "มีอาการ",
    "มีอาการอะไร",
    "อาการเป็นยังไง",
    "อาการเป็นอย่างไร",
    "symptom",
    "symptoms",
    "เป็นอะไรมา",
    "มาเรื่องอะไร",
    "มาทำอะไร",
    "มาทำไม",
    "เป็นยังไงบ้าง",
    "เป็นอย่างไรบ้าง",
    "ไม่สบาย",
    "ให้ช่วยอะไร",
    "มีอะไรให้ช่วย",
    "สวัสดี",
    "what brings you",
    "how do you feel",
    "how are you feeling",
    "how are you",
    "how can i help",
    "what happened",
    "hello",
    "เป็นมานาน",
    "เป็นมานานแค่ไหน",
    "เป็นมานานเท่าไร",
    "เป็นมากี่วัน",
    "เป็นมากี่เดือน",
    "เป็นมากี่",
    "เป็นมาตั้งแต่",
    "กี่วันแล้ว",
    "นานแค่ไหน",
    "นานหรือยัง",
    "มานานเท่าไร",
    "มากี่ชั่วโมง",
    "มากี่วัน",
    "มากี่สัปดาห์",
    "มากี่อาทิตย์",
    "มากี่เดือน",
    "มากี่ปี",
    "ตั้งแต่เมื่อ",
    "เริ่มเมื่อ",
    "เริ่มตั้งแต่",
    "เริ่มเป็น",
    "เริ่มมีอาการ",
    "how long",
    "since when",
    "when did it start",
    "ปัสสาวะแสบ",
    "ฉี่แสบ",
    "แสบขัด",
    "ปัสสาวะบ่อย",
    "ฉี่บ่อย",
    "ท้องน้อย",
    "ปัสสาวะเป็นยังไง",
    "dysuria",
    "burning",
    "pass urine"
   ]
  },
  "Flank Pain": {
   "kind": "ask",
   "icon": "symptom",
   "name": [
    "ปวดหลังหรือสีข้าง",
    "Back or flank pain"
   ],
   "ask": [
    "ปวดหลังหรือปวดสีข้างไหม",
    "Any pain in your back or side?"
   ],
   "words": [
    "ปวดหลัง",
    "สีข้าง",
    "ปวดสีข้าง",
    "ปวดเอว",
    "บั้นเอว",
    "flank",
    "back pain",
    "in your back"
   ]
  },
  "Pregnancy Test": {
   "kind": "document",
   "icon": "pregnant",
   "name": [
    "ผลตรวจครรภ์",
    "Pregnancy test"
   ],
   "ask": [
    "ขอดูผลตรวจการตั้งครรภ์",
    "May I see the pregnancy test?"
   ],
   "words": [
    "ตรวจการตั้งครรภ์",
    "ผลตรวจการตั้งครรภ์",
    "ตรวจครรภ์",
    "ผลตรวจครรภ์",
    "ตรวจท้อง",
    "pregnancy test",
    "ตั้งครรภ์",
    "ตั้งท้อง",
    "ท้องไหม",
    "ท้องอยู่",
    "ท้องหรือ",
    "ท้องรึ",
    "ท้องกี่",
    "มีครรภ์",
    "อายุครรภ์",
    "pregnant",
    "pregnancy"
   ]
  },
  "Recent Antibiotic Use": {
   "kind": "ask",
   "icon": "pill",
   "name": [
    "ยาปฏิชีวนะช่วงนี้",
    "Recent antibiotics"
   ],
   "ask": [
    "ช่วงนี้ได้ยาปฏิชีวนะมาบ้างไหม",
    "Have you had any antibiotics recently?"
   ],
   "words": [
    "ยาปฏิชีวนะ",
    "กินยาปฏิชีวนะ",
    "ได้ยาปฏิชีวนะ",
    "ยาฆ่าเชื้อ",
    "กินยาฆ่าเชื้อ",
    "ยาแก้อักเสบ",
    "กินยาแก้อักเสบ",
    "antibiotic"
   ]
  },
  "Cigarettes per Day": {
   "kind": "ask",
   "icon": "life",
   "name": [
    "จำนวนมวนต่อวัน",
    "Cigarettes per day"
   ],
   "ask": [
    "สูบวันละกี่มวน",
    "How many cigarettes do you smoke a day?"
   ],
   "words": [
    "บุหรี่",
    "สูบ",
    "สูบบุหรี่",
    "smoke",
    "smoking",
    "cigarette",
    "กี่มวน",
    "วันละกี่มวน",
    "สูบวันละ",
    "สูบมานาน",
    "สูบมากี่ปี",
    "how many cigarettes"
   ]
  },
  "Time to First Cigarette": {
   "kind": "ask",
   "icon": "time",
   "name": [
    "มวนแรกหลังตื่น",
    "First cigarette of the day"
   ],
   "ask": [
    "ตื่นมานานแค่ไหนถึงสูบมวนแรก",
    "How soon after waking do you smoke?"
   ],
   "words": [
    "มวนแรก",
    "สูบมวนแรก",
    "หลังตื่น",
    "ตื่นมา",
    "ตื่นมานานแค่ไหน",
    "ตื่นนอน",
    "first cigarette",
    "after waking",
    "wake up"
   ]
  },
  "Previous Quit Attempts": {
   "kind": "ask",
   "icon": "history",
   "name": [
    "ประวัติการเลิกบุหรี่",
    "Past quit attempts"
   ],
   "ask": [
    "เคยลองเลิกมาแล้วกี่ครั้ง",
    "How many times have you tried to quit?"
   ],
   "words": [
    "เคยเลิก",
    "เลิกบุหรี่",
    "เคยเลิกบุหรี่",
    "ลองเลิก",
    "เคยหยุดสูบ",
    "หยุดบุหรี่",
    "tried to quit",
    "quit",
    "stop smoking"
   ]
  },
  "Psychiatric or Seizure History": {
   "kind": "ask",
   "icon": "brain",
   "name": [
    "ประวัติจิตเวชหรือชัก",
    "Mental health or seizure history"
   ],
   "ask": [
    "เคยเป็นโรคจิตเวชหรือเคยชักไหม",
    "Have you ever had a mental health condition or a seizure?"
   ],
   "words": [
    "จิตเวช",
    "โรคจิต",
    "ซึมเศร้า",
    "เคยชัก",
    "ลมชัก",
    "ชัก",
    "psychiatric",
    "mental health",
    "depress",
    "seizure"
   ]
  },
  "Caffeine": {
   "kind": "ask",
   "icon": "food",
   "name": [
    "กาแฟ",
    "Coffee"
   ],
   "ask": [
    "ดื่มกาแฟวันละกี่แก้ว",
    "How many cups of coffee do you drink a day?"
   ],
   "words": [
    "กาแฟ",
    "ดื่มกาแฟ",
    "กินกาแฟ",
    "คาเฟอีน",
    "coffee",
    "caffeine"
   ]
  },
  "Affected Joint": {
   "kind": "ask",
   "icon": "symptom",
   "name": [
    "ข้อที่ปวด",
    "Affected joint"
   ],
   "ask": [
    "ปวดข้อไหน เป็นมานานแค่ไหน",
    "Which joint hurts, and since when?"
   ],
   "words": [
    "ข้อไหน",
    "ปวดข้อ",
    "ปวดข้อไหน",
    "ข้อบวม",
    "ปวดตรงไหน",
    "ปวดที่ไหน",
    "เป็นตรงไหน",
    "เป็นที่ไหน",
    "ตรงไหน",
    "ที่ไหน",
    "which joint",
    "where is",
    "where does",
    "where does it hurt",
    "อาการ",
    "มีอาการ",
    "มีอาการอะไร",
    "อาการเป็นยังไง",
    "อาการเป็นอย่างไร",
    "symptom",
    "symptoms",
    "เป็นมานาน",
    "เป็นมานานแค่ไหน",
    "เป็นมานานเท่าไร",
    "เป็นมากี่วัน",
    "เป็นมากี่เดือน",
    "เป็นมากี่",
    "เป็นมาตั้งแต่",
    "กี่วันแล้ว",
    "นานแค่ไหน",
    "นานหรือยัง",
    "มานานเท่าไร",
    "มากี่ชั่วโมง",
    "มากี่วัน",
    "มากี่สัปดาห์",
    "มากี่อาทิตย์",
    "มากี่เดือน",
    "มากี่ปี",
    "ตั้งแต่เมื่อ",
    "เริ่มเมื่อ",
    "เริ่มตั้งแต่",
    "เริ่มเป็น",
    "เริ่มมีอาการ",
    "how long",
    "since when",
    "when did it start"
   ]
  },
  "Flares in Past 12 Months": {
   "kind": "ask",
   "icon": "history",
   "name": [
    "จำนวนครั้งที่กำเริบ",
    "Flares in 12 months"
   ],
   "ask": [
    "12 เดือนที่ผ่านมา กำเริบมาแล้วกี่ครั้ง",
    "How many flares in the past 12 months?"
   ],
   "words": [
    "กำเริบ",
    "กี่ครั้ง",
    "เป็นมากี่ครั้ง",
    "เคยเป็นแบบนี้",
    "เคยเป็นมาก่อน",
    "เคยปวดแบบนี้",
    "flare",
    "how many times",
    "had this before",
    "บ่อยแค่ไหน",
    "เป็นบ่อย",
    "บ่อยไหม",
    "กี่วันต่อสัปดาห์",
    "สัปดาห์ละกี่",
    "อาทิตย์ละกี่",
    "ถี่แค่ไหน",
    "how often",
    "how many days a week"
   ]
  },
  "Serum Urate": {
   "kind": "document",
   "icon": "blood",
   "name": [
    "กรดยูริก",
    "Uric acid"
   ],
   "ask": [
    "ขอดูค่ากรดยูริก",
    "May I see the uric acid result?"
   ],
   "words": [
    "ยูริก",
    "กรดยูริก",
    "ค่ายูริก",
    "ยูริค",
    "uric",
    "urate",
    "ผลเลือด",
    "ผลตรวจเลือด",
    "ผลแล็บ",
    "ผลแลป",
    "ผลแลบ",
    "ค่าแล็บ",
    "blood test",
    "lab result"
   ]
  },
  "Tophi": {
   "kind": "measure",
   "icon": "symptom",
   "name": [
    "ก้อนโทฟัส",
    "Tophi"
   ],
   "ask": [
    "ขอตรวจหาก้อนโทฟัส",
    "May I check for tophi?"
   ],
   "words": [
    "โทฟัส",
    "ก้อนโทฟัส",
    "มีก้อน",
    "ก้อนที่ข้อ",
    "tophi",
    "tophus",
    "lump"
   ]
  },
  "Cardiovascular Disease": {
   "kind": "ask",
   "icon": "heart",
   "name": [
    "โรคหัวใจและหลอดเลือด",
    "Heart and vessel disease"
   ],
   "ask": [
    "มีโรคหัวใจหรือหลอดเลือดไหม",
    "Do you have any heart or blood vessel disease?"
   ],
   "words": [
    "โรคหัวใจ",
    "โรคหลอดเลือด",
    "หลอดเลือด",
    "heart disease",
    "blood vessel",
    "cardiovascular",
    "โรคประจำตัว",
    "ประวัติโรค",
    "ประวัติเจ็บป่วย",
    "ประวัติการเจ็บป่วย",
    "เคยป่วย",
    "เคยเป็นอะไร",
    "เคยเป็นโรค",
    "มีโรคอะไร",
    "เป็นโรคอะไร",
    "โรคความดัน",
    "เป็นความดัน",
    "ความดันสูงไหม",
    "เบาหวาน",
    "เป็นเบาหวาน",
    "โรคเบาหวาน",
    "โรคไต",
    "โรคตับ",
    "โรคกระเพาะ",
    "แผลในกระเพาะ",
    "medical condition",
    "long-term condition",
    "medical history",
    "past history",
    "underlying",
    "chronic disease",
    "diabetes",
    "hypertension",
    "high blood pressure",
    "kidney disease",
    "liver disease",
    "stomach ulcer",
    "peptic ulcer"
   ]
  },
  "Urine Protein": {
   "kind": "document",
   "icon": "urine",
   "name": [
    "โปรตีนในปัสสาวะ",
    "Urine protein"
   ],
   "ask": [
    "ขอดูผลโปรตีนในปัสสาวะ",
    "May I see the urine protein result?"
   ],
   "words": [
    "urine protein",
    "proteinuria",
    "อัลบูมินในปัสสาวะ",
    "โปรตีนในปัสสาวะ",
    "โปรตีนรั่ว",
    "ไข่ขาวในปัสสาวะ",
    "ไข่ขาวรั่ว",
    "ตรวจปัสสาวะ",
    "ตรวจปัสสาวะเป็นยังไง",
    "ผลปัสสาวะ",
    "ผลปัสสาวะเป็นยังไง",
    "albuminuria",
    "urine test"
   ]
  },
  "Supplements": {
   "kind": "ask",
   "icon": "pill",
   "name": [
    "วิตามินและอาหารเสริม",
    "Vitamins and supplements"
   ],
   "ask": [
    "กินวิตามินหรืออาหารเสริมอยู่ไหม",
    "Do you take any vitamins or supplements?"
   ],
   "words": [
    "วิตามิน",
    "กินวิตามิน",
    "อาหารเสริม",
    "กินอาหารเสริม",
    "โฟลิก",
    "โฟลิค",
    "ยาบำรุง",
    "ธาตุเหล็ก",
    "vitamin",
    "supplement",
    "folic"
   ]
  },
  "Endoscopy": {
   "kind": "document",
   "icon": "image",
   "name": [
    "ผลส่องกล้อง",
    "Endoscopy"
   ],
   "ask": [
    "ขอดูผลส่องกล้อง",
    "May I see the endoscopy result?"
   ],
   "words": [
    "ส่องกล้อง",
    "แผลในกระเพาะ",
    "แผลในลำไส้",
    "endoscopy",
    "ulcer"
   ]
  },
  "H. pylori": {
   "kind": "document",
   "icon": "other",
   "name": [
    "ผลตรวจเชื้อ H. pylori",
    "H. pylori test"
   ],
   "ask": [
    "ขอดูผลตรวจเชื้อ H. pylori",
    "May I see the H. pylori test?"
   ],
   "words": [
    "h. pylori",
    "pylori",
    "ไพโลไร",
    "ตรวจเชื้อ",
    "เชื้อในกระเพาะ"
   ]
  },
  "Previous H. pylori Treatment": {
   "kind": "ask",
   "icon": "history",
   "name": [
    "การรักษาเชื้อครั้งก่อน",
    "Past H. pylori treatment"
   ],
   "ask": [
    "เคยรักษาเชื้อ H. pylori มาก่อนไหม",
    "Have you been treated for H. pylori before?"
   ],
   "words": [
    "เคยรักษา",
    "รักษามาก่อน",
    "รักษาเชื้อ",
    "treated for",
    "treatment before",
    "treated before"
   ]
  },
  "Previous Macrolide Use": {
   "kind": "ask",
   "icon": "pill",
   "name": [
    "เคยใช้ยากลุ่ม Macrolide",
    "Past macrolide use"
   ],
   "ask": [
    "เคยได้ยากลุ่ม Macrolide มาก่อนไหม",
    "Have you taken a macrolide before?"
   ],
   "words": [
    "macrolide",
    "แมคโครไลด์",
    "clarithromycin",
    "คลาริโทรมัยซิน",
    "azithromycin",
    "ยาปฏิชีวนะ",
    "กินยาปฏิชีวนะ",
    "ได้ยาปฏิชีวนะ",
    "ยาฆ่าเชื้อ",
    "กินยาฆ่าเชื้อ",
    "ยาแก้อักเสบ",
    "กินยาแก้อักเสบ",
    "antibiotic"
   ]
  },
  "Sputum AFB": {
   "kind": "document",
   "icon": "lungs",
   "name": [
    "ผลเสมหะ AFB",
    "Sputum AFB"
   ],
   "ask": [
    "ขอดูผลตรวจเสมหะ AFB",
    "May I see the sputum AFB result?"
   ],
   "words": [
    "afb",
    "ตรวจเสมหะ",
    "ผลเสมหะ",
    "ผลตรวจเสมหะ",
    "sputum"
   ]
  },
  "Xpert MTB/RIF": {
   "kind": "document",
   "icon": "lungs",
   "name": [
    "ผล Xpert MTB/RIF",
    "Xpert MTB/RIF"
   ],
   "ask": [
    "ขอดูผล Xpert MTB/RIF",
    "May I see the Xpert MTB/RIF result?"
   ],
   "words": [
    "xpert",
    "เชื้อดื้อยา",
    "ดื้อยา",
    "เชื้อวัณโรค",
    "ตรวจเสมหะ",
    "ผลเสมหะ",
    "ผลตรวจเสมหะ",
    "rifampicin",
    "mtb",
    "resistant"
   ]
  },
  "HIV": {
   "kind": "document",
   "icon": "blood",
   "name": [
    "ผล HIV",
    "HIV test"
   ],
   "ask": [
    "ขอดูผล HIV",
    "May I see the HIV test result?"
   ],
   "words": [
    "hiv",
    "เอชไอวี",
    "เอดส์"
   ]
  },
  "Baseline ALT": {
   "kind": "document",
   "icon": "liver",
   "name": [
    "ค่าตับ ALT ก่อนเริ่มยา",
    "Baseline ALT"
   ],
   "ask": [
    "ขอดูค่าตับ ALT ก่อนเริ่มยา",
    "May I see the baseline ALT?"
   ],
   "words": [
    "ค่าตับ alt",
    "ค่า alt",
    "ผล alt",
    "alt",
    "sgpt",
    "ค่าตับก่อนเริ่มยา",
    "baseline alt",
    "ค่าตับ",
    "การทำงานของตับ",
    "ตับทำงาน",
    "ตับเป็นยังไง",
    "ผลตับ",
    "เอนไซม์ตับ",
    "liver function",
    "liver enzyme",
    "lft",
    "ผลเลือด",
    "ผลตรวจเลือด",
    "ผลแล็บ",
    "ผลแลป",
    "ผลแลบ",
    "ค่าแล็บ",
    "blood test",
    "lab result"
   ]
  },
  "Baseline Total Bilirubin": {
   "kind": "document",
   "icon": "liver",
   "name": [
    "บิลิรูบินก่อนเริ่มยา",
    "Baseline bilirubin"
   ],
   "ask": [
    "ขอดูค่าบิลิรูบินก่อนเริ่มยา",
    "May I see the baseline bilirubin?"
   ],
   "words": [
    "บิลิรูบิน",
    "ค่าตับก่อนเริ่มยา",
    "bilirubin",
    "ค่าตับ",
    "การทำงานของตับ",
    "ตับทำงาน",
    "ตับเป็นยังไง",
    "ผลตับ",
    "เอนไซม์ตับ",
    "liver function",
    "liver enzyme",
    "lft",
    "ผลเลือด",
    "ผลตรวจเลือด",
    "ผลแล็บ",
    "ผลแลป",
    "ผลแลบ",
    "ค่าแล็บ",
    "blood test",
    "lab result"
   ]
  },
  "Visual Acuity and Color Vision": {
   "kind": "document",
   "icon": "other",
   "name": [
    "สายตาและการเห็นสี",
    "Eyesight and color vision"
   ],
   "ask": [
    "ขอดูผลตรวจสายตาและการเห็นสี",
    "May I see the eyesight and color vision results?"
   ],
   "words": [
    "สายตา",
    "ตรวจสายตา",
    "มองเห็น",
    "การมองเห็น",
    "ตามัว",
    "ตาบอดสี",
    "เห็นสี",
    "การเห็นสี",
    "eyesight",
    "vision",
    "blurred",
    "blurry"
   ]
  },
  "ECG": {
   "kind": "document",
   "icon": "heart",
   "name": [
    "คลื่นไฟฟ้าหัวใจ",
    "ECG"
   ],
   "ask": [
    "ขอดูคลื่นไฟฟ้าหัวใจ",
    "May I see the ECG?"
   ],
   "words": [
    "คลื่นไฟฟ้าหัวใจ",
    "คลื่นหัวใจ",
    "หัวใจเต้น",
    "ชีพจร",
    "ecg",
    "ekg",
    "heart rate",
    "heart rhythm",
    "pulse"
   ]
  },
  "Echocardiogram": {
   "kind": "document",
   "icon": "image",
   "name": [
    "ผลเอคโคหัวใจ",
    "Echocardiogram"
   ],
   "ask": [
    "ขอดูผลเอคโคหัวใจ",
    "May I see the echocardiogram?"
   ],
   "words": [
    "เอคโค",
    "เอ็กโค",
    "เอคโคหัวใจ",
    "ลิ้นหัวใจ",
    "บีบตัว",
    "echocardiogram",
    "echo",
    "lvef",
    "heart valve"
   ]
  },
  "History of Stroke, TIA, Heart Failure or Vascular Disease": {
   "kind": "ask",
   "icon": "heart",
   "name": [
    "ประวัติหลอดเลือดสมองและหัวใจล้มเหลว",
    "Stroke or heart failure history"
   ],
   "ask": [
    "เคยเป็นโรคหลอดเลือดสมอง หัวใจล้มเหลว หรือโรคหลอดเลือดไหม",
    "Have you ever had a stroke, heart failure or vascular disease?"
   ],
   "words": [
    "หลอดเลือดสมอง",
    "สโตรก",
    "อัมพาต",
    "อัมพฤกษ์",
    "หัวใจล้มเหลว",
    "หัวใจวาย",
    "โรคหลอดเลือด",
    "โรคหัวใจ",
    "stroke",
    "heart failure",
    "vascular disease",
    "heart disease"
   ]
  },
  "NYHA Class": {
   "kind": "document",
   "icon": "score",
   "name": [
    "ระดับ NYHA",
    "NYHA class"
   ],
   "ask": [
    "ขอดูระดับ NYHA",
    "May I see the NYHA class?"
   ],
   "words": [
    "nyha",
    "ระดับความเหนื่อย"
   ]
  },
  "LVEF": {
   "kind": "document",
   "icon": "heart",
   "name": [
    "การบีบตัวของหัวใจ LVEF",
    "LVEF"
   ],
   "ask": [
    "ขอดูค่าการบีบตัวของหัวใจ LVEF",
    "May I see the LVEF?"
   ],
   "words": [
    "lvef",
    "บีบตัว",
    "การบีบตัว",
    "เอคโค",
    "เอ็กโค",
    "ejection fraction",
    "echo"
   ]
  }
 },
 "cases": {
  "HTN-001": {
   "who": "man-mid",
   "look": 0,
   "mood": "neutral",
   "place": "ward",
   "speaker": "patient",
   "opening": [
    "ตรวจสุขภาพแล้วเจอความดันสูงครับ คุณหมอเลยให้วัดความดันที่บ้านมา 7 วัน",
    "My blood pressure was high at a check-up, so the doctor had me measure it at home for 7 days."
   ],
   "source": "ตรวจพบความดันโลหิตสูงต่อเนื่องจากการตรวจสุขภาพและการติดตามครั้งก่อน แพทย์ให้ผู้ป่วยวัดความดันโลหิตที่บ้านด้วยเครื่องวัดชนิดต้นแขนที่ผ่านการรับรองเป็นเวลา 7 วัน",
   "first": [
    "Past Medical History",
    "Current Antihypertensive Medication",
    "Symptoms Suggestive of Acute Target Organ Damage"
   ],
   "sayTh": {
    "Age": "58 ปีครับ",
    "Past Medical History": "โรคไตเรื้อรังกับข้อเสื่อมครับ ปวดเข่าเป็นครั้งคราว มักซื้อยาแก้ปวดกินเอง",
    "Diabetes Mellitus": "เท่าที่รู้ไม่เป็นเบาหวานครับ",
    "Current Antihypertensive Medication": "ยังไม่ได้กินยาความดันเลยครับ",
    "Smoking Status": "ยังสูบอยู่ครับ",
    "Dietary History": "กินของเค็ม โซเดียมสูงบ่อยครับ",
    "Symptoms Suggestive of Acute Target Organ Damage": "ไม่มีครับ ไม่เจ็บหน้าอก ไม่หอบเหนื่อย แขนขาไม่อ่อนแรง"
   },
   "words": {
    "Past Medical History": [
     "กินยาอะไร",
     "กินยาไร",
     "กินยาอยู่",
     "กินยาตัวไหน",
     "กินยาไหม",
     "กินยาประจำ",
     "มียาประจำ",
     "ยาที่กิน",
     "ยาที่ใช้",
     "ยาประจำ",
     "ยากินประจำ",
     "ยาเดิม",
     "ใช้ยาอะไร",
     "ใช้ยาอยู่",
     "ใช้ยาไหม",
     "ทานยาอะไร",
     "ทานยาอยู่",
     "มียาอะไร",
     "ยาอะไรอยู่",
     "ยาอะไรบ้าง",
     "มียากิน",
     "ยาชื่ออะไร",
     "วันละกี่เม็ด",
     "ครั้งละกี่เม็ด",
     "กี่เม็ด",
     "กินยาวันละ",
     "กินยาครั้งละ",
     "ยาละลายลิ่มเลือด",
     "ยากันเลือดแข็ง",
     "ยาต้านการแข็งตัว",
     "current medication",
     "current medicine",
     "medication",
     "medicine",
     "taking any drug",
     "blood thinner",
     "anticoagulant",
     "ซื้อยา",
     "ยาแก้ปวด",
     "กินยาแก้ปวด",
     "พารา",
     "พาราเซตามอล",
     "ไอบูโพรเฟน",
     "แอสไพริน",
     "paracetamol",
     "ibuprofen",
     "aspirin",
     "nsaid",
     "painkiller"
    ],
    "Current Antihypertensive Medication": [
     "กินยาอะไร",
     "กินยาไร",
     "กินยาอยู่",
     "กินยาตัวไหน",
     "กินยาไหม",
     "กินยาประจำ",
     "มียาประจำ",
     "ยาที่กิน",
     "ยาที่ใช้",
     "ยาประจำ",
     "ยากินประจำ",
     "ยาเดิม",
     "ใช้ยาอะไร",
     "ใช้ยาอยู่",
     "ใช้ยาไหม",
     "ทานยาอะไร",
     "ทานยาอยู่",
     "มียาอะไร",
     "ยาอะไรอยู่",
     "ยาอะไรบ้าง",
     "มียากิน",
     "ยาชื่ออะไร",
     "วันละกี่เม็ด",
     "ครั้งละกี่เม็ด",
     "กี่เม็ด",
     "กินยาวันละ",
     "กินยาครั้งละ",
     "ยาละลายลิ่มเลือด",
     "ยากันเลือดแข็ง",
     "ยาต้านการแข็งตัว",
     "current medication",
     "current medicine",
     "medication",
     "medicine",
     "taking any drug",
     "blood thinner",
     "anticoagulant"
    ]
   },
   "feedback": "end"
  },
  "DM-001": {
   "who": "woman-old",
   "look": 0,
   "mood": "neutral",
   "place": "ward",
   "speaker": "patient",
   "opening": [
    "วันนี้มาติดตามเรื่องเบาหวานค่ะ ช่วงหนึ่งเดือนที่ผ่านมามือสั่น เหงื่อออก หิวมากก่อนมื้ออาหารหลายครั้ง",
    "I am here for a diabetes follow-up. Over the past month I have had shaky hands, sweating and strong hunger before meals several times."
   ],
   "source": "มาพบแพทย์เพื่อติดตามการควบคุมระดับน้ำตาลในเลือด ผู้ป่วยแจ้งว่าช่วงหนึ่งเดือนที่ผ่านมาเคยมีอาการมือสั่น เหงื่อออก และหิวมากก่อนมื้ออาหารหลายครั้ง",
   "first": [
    "Diabetes Duration",
    "Current Diabetes Medication 1",
    "Meal Pattern"
   ],
   "sayTh": {
    "Age": "62 ปีค่ะ",
    "Diabetes Duration": "เป็นเบาหวานมา 8 ปีแล้วค่ะ แล้วก็มีโรคไตเรื้อรัง",
    "Current Diabetes Medication 1": "กิน Metformin 500 mg วันละ 2 ครั้งค่ะ",
    "Current Diabetes Medication 2": "อีกตัวคือ Glipizide แบบ immediate-release 5 mg วันละ 2 ครั้ง ก่อนอาหารค่ะ",
    "Current Antihypertensive Medication": "กิน Losartan 100 mg วันละครั้งค่ะ กินได้ไม่มีปัญหา",
    "Current Lipid-Lowering Medication": "กิน Atorvastatin 20 mg วันละครั้งค่ะ",
    "Previous Diabetic Ketoacidosis": "ไม่เคยค่ะ",
    "Meal Pattern": "บางครั้งก็ข้ามมื้อ หรือกินไม่ตรงเวลาค่ะ"
   },
   "openingWords": [
    "น้ำตาลต่ำ",
    "น้ำตาลตก",
    "low blood sugar",
    "low sugar"
   ],
   "feedback": "end"
  },
  "ASTH-001": {
   "who": "woman-young",
   "look": 0,
   "mood": "neutral",
   "place": "ward",
   "speaker": "patient",
   "opening": [
    "หายใจมีเสียงหวีด แน่นหน้าอก แล้วก็ไอ เป็นๆ หายๆ มาประมาณ 8 เดือนแล้วค่ะ",
    "I have had wheezing, a tight chest and a cough on and off for about 8 months."
   ],
   "source": "อาการหายใจมีเสียงหวีด แน่นหน้าอก และไอเป็น ๆ หาย ๆ มาประมาณ 8 เดือน",
   "first": [
    "Symptom Duration",
    "Daytime Symptoms",
    "Current Medication"
   ],
   "sayTh": {
    "Age": "28 ปีค่ะ",
    "Chief Complaint": "หายใจมีเสียงหวีด แน่นหน้าอก แล้วก็ไอ เป็นๆ หายๆ ค่ะ",
    "Symptom Duration": "8 เดือนแล้วค่ะ",
    "Daytime Symptoms": "ช่วง 4 สัปดาห์ที่ผ่านมา เป็นประมาณ 5 วันต่อสัปดาห์ค่ะ",
    "Night-time Awakening": "ตื่นกลางดึก 2 ครั้งในช่วง 4 สัปดาห์ที่ผ่านมาค่ะ",
    "Activity Limitation": "เลี่ยงการออกกำลังกายค่ะ เพราะมีอาการทางการหายใจ",
    "Known Triggers": "โดนฝุ่นในบ้าน ทำความสะอาดห้อง หรือออกกำลังกายแล้วจะเป็นค่ะ",
    "Past Medical History": "เป็นจมูกอักเสบภูมิแพ้ค่ะ",
    "Smoking History": "ไม่เคยสูบค่ะ",
    "Current Medication": "พ่น Salbutamol กดละ 100 mcg เฉพาะตอนมีอาการค่ะ",
    "Current ICS-containing Therapy": "ไม่มีค่ะ",
    "Recent Severe Exacerbation": "ไม่มีค่ะ 12 เดือนที่ผ่านมาไม่ได้นอนโรงพยาบาล และไม่ได้ยาสเตียรอยด์แบบกินหรือฉีด",
    "Known Drug Allergy": "เท่าที่รู้ไม่แพ้ยาอะไรค่ะ"
   },
   "feedback": "end"
  },
  "COPD-001": {
   "who": "man-old",
   "look": 0,
   "mood": "tired",
   "place": "ward",
   "speaker": "patient",
   "opening": [
    "ไอมีเสมหะกับเหนื่อยง่ายเวลาออกแรงมาหลายปีแล้วครับ ช่วง 2 ปีที่ผ่านมาค่อยๆ เหนื่อยขึ้น",
    "I have had a cough with phlegm and got out of breath on exertion for many years. The breathlessness has slowly got worse over the past 2 years."
   ],
   "source": "อาการไอมีเสมหะเรื้อรังและเหนื่อยง่ายเมื่อออกแรงเป็นเวลาหลายปี อาการเหนื่อยเพิ่มขึ้นอย่างช้า ๆ ในช่วง 2 ปีที่ผ่านมา",
   "first": [
    "Chief Complaint",
    "Smoking History",
    "Current Respiratory Medication"
   ],
   "sayTh": {
    "Age": "65 ปีครับ",
    "Chief Complaint": "ไอมีเสมหะเรื้อรังกับเหนื่อยเวลาออกแรงครับ",
    "Smoking History": "วันละ 20 มวน มา 40 ปีแล้วครับ ตอนนี้ก็ยังสูบอยู่",
    "Past Medical History": "โรคปอดอุดกั้นเรื้อรัง (COPD) กับความดันสูงครับ",
    "History of Asthma": "ไม่เคยมีหมอบอกว่าเป็นหอบหืดครับ",
    "Severe Exacerbations During Previous 12 Months": "1 ครั้งครับ ต้องนอนโรงพยาบาลเมื่อ 5 เดือนก่อน",
    "Current Respiratory Medication": "พ่น Salbutamol กดละ 100 mcg เฉพาะตอนมีอาการครับ",
    "Current Maintenance Respiratory Medication": "ไม่มียาที่ต้องพ่นประจำครับ",
    "Other Medication": "กิน Amlodipine 5 mg วันละครั้งครับ",
    "Home Oxygen Therapy": "ไม่ได้ใช้ครับ",
    "Known Drug Allergy": "เท่าที่รู้ไม่แพ้ยาอะไรครับ"
   },
   "openingWords": [
    "เป็นมานาน",
    "เป็นมานานแค่ไหน",
    "เป็นมานานเท่าไร",
    "เป็นมากี่วัน",
    "เป็นมากี่เดือน",
    "เป็นมากี่",
    "เป็นมาตั้งแต่",
    "กี่วันแล้ว",
    "นานแค่ไหน",
    "นานหรือยัง",
    "มานานเท่าไร",
    "มากี่ชั่วโมง",
    "มากี่วัน",
    "มากี่สัปดาห์",
    "มากี่อาทิตย์",
    "มากี่เดือน",
    "มากี่ปี",
    "ตั้งแต่เมื่อ",
    "เริ่มเมื่อ",
    "เริ่มตั้งแต่",
    "เริ่มเป็น",
    "เริ่มมีอาการ",
    "how long",
    "since when",
    "when did it start"
   ],
   "feedback": "end"
  },
  "CELL-001": {
   "who": "man-mid",
   "look": 1,
   "mood": "pain",
   "place": "ward",
   "speaker": "patient",
   "opening": [
    "หน้าแข้งซ้ายปวด บวม แดง ร้อนมา 2 วันแล้วครับ",
    "My left shin has been painful, swollen, red and hot for 2 days."
   ],
   "source": "อาการปวด บวม แดง และร้อนบริเวณหน้าแข้งซ้ายเป็นเวลา 2 วัน",
   "first": [
    "Chief Complaint",
    "Affected Area",
    "Known Drug Allergy"
   ],
   "sayTh": {
    "Age": "48 ปีครับ",
    "Chief Complaint": "ขาซ้ายท่อนล่างปวด แดง บวม อุ่นๆ มา 2 วันครับ",
    "Affected Area": "หน้าแข้งซ้ายครับ",
    "Past Medical History": "ไม่เป็นเบาหวาน ไม่มีภูมิคุ้มกันบกพร่อง แล้วก็ไม่เป็นโรคไตเรื้อรังครับ",
    "Recent Hospitalization or Antibiotic Exposure": "3 เดือนที่ผ่านมาไม่ได้นอนโรงพยาบาล แล้วก็ไม่ได้ใช้ยาปฏิชีวนะครับ",
    "Known Drug Allergy": "เท่าที่รู้ไม่แพ้ยาอะไรครับ",
    "Current Medication": "กิน Paracetamol 500 mg เวลาปวดครับ"
   },
   "openingWords": [
    "เป็นมานาน",
    "เป็นมานานแค่ไหน",
    "เป็นมานานเท่าไร",
    "เป็นมากี่วัน",
    "เป็นมากี่เดือน",
    "เป็นมากี่",
    "เป็นมาตั้งแต่",
    "กี่วันแล้ว",
    "นานแค่ไหน",
    "นานหรือยัง",
    "มานานเท่าไร",
    "มากี่ชั่วโมง",
    "มากี่วัน",
    "มากี่สัปดาห์",
    "มากี่อาทิตย์",
    "มากี่เดือน",
    "มากี่ปี",
    "ตั้งแต่เมื่อ",
    "เริ่มเมื่อ",
    "เริ่มตั้งแต่",
    "เริ่มเป็น",
    "เริ่มมีอาการ",
    "how long",
    "since when",
    "when did it start"
   ],
   "feedback": "end"
  },
  "ADR-001": {
   "who": "woman-young",
   "look": 1,
   "mood": "pain",
   "place": "ward",
   "speaker": "patient",
   "opening": [
    "เจ็บคอ มีไข้ แล้วก็กลืนเจ็บมา 3 วันค่ะ",
    "I have had a sore throat, a fever and pain when swallowing for 3 days."
   ],
   "source": "อาการเจ็บคอ ไข้ และกลืนเจ็บเป็นเวลา 3 วัน",
   "first": [
    "Chief Complaint",
    "Previous Reported Drug Reaction",
    "Current Medication"
   ],
   "sayTh": {
    "Age": "32 ปีค่ะ",
    "Chief Complaint": "เจ็บคอ มีไข้ กลืนแล้วเจ็บมา 3 วันค่ะ",
    "Past Medical History": "เท่าที่รู้ไม่มีโรคประจำตัวค่ะ",
    "History of Asthma": "ไม่มีค่ะ",
    "Previous Reported Drug Reaction": "เมื่อประมาณ 2 ปีก่อน กิน Clarithromycin แล้วคลื่นไส้ ปวดท้องค่ะ",
    "Previous Penicillin Exposure": "เคยกิน Amoxicillin จนครบค่ะ ไม่มีอาการผิดปกติ",
    "Current Medication": "กิน Paracetamol 500 mg เวลามีไข้ค่ะ"
   },
   "openingWords": [
    "เป็นมานาน",
    "เป็นมานานแค่ไหน",
    "เป็นมานานเท่าไร",
    "เป็นมากี่วัน",
    "เป็นมากี่เดือน",
    "เป็นมากี่",
    "เป็นมาตั้งแต่",
    "กี่วันแล้ว",
    "นานแค่ไหน",
    "นานหรือยัง",
    "มานานเท่าไร",
    "มากี่ชั่วโมง",
    "มากี่วัน",
    "มากี่สัปดาห์",
    "มากี่อาทิตย์",
    "มากี่เดือน",
    "มากี่ปี",
    "ตั้งแต่เมื่อ",
    "เริ่มเมื่อ",
    "เริ่มตั้งแต่",
    "เริ่มเป็น",
    "เริ่มมีอาการ",
    "how long",
    "since when",
    "when did it start"
   ],
   "feedback": "end"
  },
  "BIP-001": {
   "who": "man-mid",
   "look": 2,
   "mood": "neutral",
   "place": "ward",
   "speaker": "patient",
   "opening": [
    "วันนี้มาตามนัดครับ มาติดตามระดับยากับผลแล็บ",
    "I am here for my appointment, to check my drug level and lab results."
   ],
   "source": "วันนี้ผู้ป่วยมาติดตามระดับยาและผลตรวจทางห้องปฏิบัติการตามนัด",
   "first": [
    "Current Maintenance Medication",
    "Medication Adherence",
    "Known Drug Allergy"
   ],
   "sayTh": {
    "Age": "42 ปีครับ",
    "Previous Episode": "เมื่อ 4 เดือนก่อนต้องนอนโรงพยาบาลครับ ตอนนั้นนอนน้อยแต่ไม่เพลีย พูดมากกว่าปกติ แล้วก็ใช้เงินเกินจำเป็น",
    "Current Maintenance Medication": "กิน Lithium Carbonate แบบ immediate-release 300 mg วันละ 2 ครั้ง ตอน 08:00 กับ 20:00 ครับ",
    "Duration of Lithium Treatment": "กินมา 4 เดือนแล้วครับ",
    "Medication Adherence": "กินสม่ำเสมอครับ ไม่ได้ลืม แล้วก็ไม่ได้กินเพิ่ม",
    "Current Neurological Symptoms": "ไม่มีครับ มือไม่ได้สั่นแรง เดินไม่เซ พูดชัด ไม่สับสน",
    "Current Gastrointestinal Symptoms": "ไม่มีครับ ไม่คลื่นไส้ ไม่อาเจียน ไม่ท้องเสีย",
    "Known Drug Allergy": "เท่าที่รู้ไม่แพ้ยาอะไรครับ"
   },
   "feedback": "end"
  },
  "NEO-001": {
   "who": "nurse",
   "look": 0,
   "mood": "worried",
   "place": "ward",
   "speaker": "staff",
   "opening": [
    "ทารกอายุประมาณ 18 ชั่วโมง เริ่มดูดนมน้อยลง ซึมลง อุณหภูมิร่างกายต่ำ หายใจเร็ว แล้วก็หยุดหายใจเป็นครั้งคราว ทีมอยากให้เภสัชกรช่วยเรื่องยา",
    "The baby is about 18 hours old and has started to feed less. The baby is drowsy, has a low body temperature, breathes fast and sometimes stops breathing. The team would like your help with the medicines."
   ],
   "source": "เมื่ออายุหลังคลอดประมาณ 18 ชั่วโมง เริ่มมีอาการดูดนมลดลง ซึมลง อุณหภูมิร่างกายต่ำ หายใจเร็ว และมีช่วงหยุดหายใจเป็นครั้งคราว ทีมรักษาสงสัย Early-onset Neonatal Sepsis และต้องการให้เภสัชกรช่วยประเมินความเหมาะสมของ Empirical Antibiotic Therapy และคำนวณขนาดยา",
   "first": [
    "Current Symptoms",
    "Postnatal Age",
    "Gestational Age at Birth"
   ],
   "sayTh": {
    "Gestational Age at Birth": "คลอดตอนอายุครรภ์ 32 สัปดาห์ 4 วัน",
    "Postnatal Age": "18 ชั่วโมงแล้ว",
    "Maternal Rupture of Membranes": "ถุงน้ำคร่ำแตกก่อนคลอด 22 ชั่วโมง",
    "Current Symptoms": "ดูดนมน้อย ซึม หายใจเร็ว อุณหภูมิไม่คงที่ แล้วก็หยุดหายใจเป็นช่วงๆ",
    "Previous Antibiotic Exposure": "ยังไม่เคยได้ยาปฏิชีวนะ",
    "Known Drug Allergy": "ยังไม่มีบันทึกว่าแพ้ยา"
   },
   "feedback": "end"
  },
  "EPI-001": {
   "who": "woman-young",
   "look": 2,
   "mood": "worried",
   "place": "ward",
   "speaker": "patient",
   "opening": [
    "ระดับยา Phenytoin ต่ำกว่าช่วงอ้างอิงค่ะ เลยกังวลว่าต้องเพิ่มยาไหม ตอนนี้ไม่มีอาการชัก",
    "My phenytoin level is below the reference range, so I worry that my dose has to go up. I am not having any seizures now."
   ],
   "source": "ผู้ป่วยกังวลว่าระดับ Phenytoin ที่ต่ำกว่าช่วงอ้างอิงอาจหมายความว่าต้องเพิ่มขนาดยา แม้ในขณะนี้ไม่มีอาการชักหรืออาการผิดปกติทางระบบประสาท",
   "first": [
    "Last Reported Seizure",
    "Current Antiseizure Medication",
    "Medication Adherence"
   ],
   "sayTh": {
    "Age": "28 ปีค่ะ",
    "Duration of Epilepsy": "เป็นมา 5 ปีแล้วค่ะ",
    "Last Reported Seizure": "ชักครั้งล่าสุดเมื่อ 2 เดือนก่อนค่ะ",
    "Current Antiseizure Medication": "กิน Phenytoin Sodium แบบ Extended-release 300 mg วันละครั้ง ตอน 20:00 ค่ะ",
    "Duration of Current Phenytoin Dose": "กินขนาดนี้มาเกิน 4 สัปดาห์แล้วค่ะ",
    "Medication Adherence": "กินสม่ำเสมอค่ะ",
    "Current Neurological Symptoms": "ไม่มีค่ะ ตาไม่กระตุก ไม่เห็นภาพซ้อน เดินไม่เซ พูดชัด",
    "Pregnancy Status": "ตอนนี้ไม่ได้ท้องค่ะ",
    "Known Drug Allergy": "เท่าที่รู้ไม่แพ้ยาอะไรค่ะ"
   },
   "feedback": "end"
  },
  "CALC-001": {
   "who": "man-old",
   "look": 1,
   "mood": "pain",
   "place": "ward",
   "speaker": "patient",
   "opening": [
    "มีไข้ ปัสสาวะแสบขัด ปวดสีข้างขวา แล้วก็คลื่นไส้อาเจียนมา 2 วันครับ",
    "I have had a fever, burning when I pass urine, pain in my right side, and nausea and vomiting for 2 days."
   ],
   "source": "อาการไข้ ปัสสาวะแสบขัด ปวดบริเวณสีข้างขวา และคลื่นไส้อาเจียนเป็นเวลา 2 วัน",
   "first": [
    "Past Medical History",
    "Regular Medication",
    "Known Drug Allergy"
   ],
   "sayTh": {
    "Age": "72 ปีครับ",
    "Past Medical History": "โรคไตเรื้อรังกับความดันสูงครับ",
    "Renal Replacement Therapy": "ไม่มีครับ ไม่ได้ฟอกไต",
    "Regular Medication": "กิน Amlodipine 5 mg วันละครั้งครับ",
    "Known Drug Allergy": "เท่าที่รู้ไม่แพ้ยาอะไรครับ"
   },
   "openingWords": [
    "เป็นมานาน",
    "เป็นมานานแค่ไหน",
    "เป็นมานานเท่าไร",
    "เป็นมากี่วัน",
    "เป็นมากี่เดือน",
    "เป็นมากี่",
    "เป็นมาตั้งแต่",
    "กี่วันแล้ว",
    "นานแค่ไหน",
    "นานหรือยัง",
    "มานานเท่าไร",
    "มากี่ชั่วโมง",
    "มากี่วัน",
    "มากี่สัปดาห์",
    "มากี่อาทิตย์",
    "มากี่เดือน",
    "มากี่ปี",
    "ตั้งแต่เมื่อ",
    "เริ่มเมื่อ",
    "เริ่มตั้งแต่",
    "เริ่มเป็น",
    "เริ่มมีอาการ",
    "how long",
    "since when",
    "when did it start"
   ],
   "feedback": "end"
  },
  "RXR-001": {
   "who": "man-mid",
   "look": 3,
   "mood": "neutral",
   "place": "shop",
   "speaker": "patient",
   "opening": [
    "วันนี้มาติดตามอาการ แล้วก็มารับยาไปใช้ต่ออีก 14 วันครับ",
    "I am here for a follow-up and to pick up medicine for another 14 days."
   ],
   "source": "วันนี้ผู้ป่วยมาติดตามอาการและรับยาเพิ่มเติมสำหรับใช้ต่ออีก 14 วันจนถึงนัดประเมินการฟื้นตัวของเม็ดเลือดขาว",
   "first": [
    "Current Posaconazole Regimen",
    "Duration of Maintenance Treatment",
    "Known Drug Allergy"
   ],
   "sayTh": {
    "Age": "46 ปีครับ",
    "Previous Posaconazole Loading Dose": "วันแรกกินยาเม็ด Posaconazole แบบ delayed-release ครั้งละ 300 mg วันละ 2 ครั้ง ครบแล้วครับ",
    "Current Posaconazole Regimen": "กินยาเม็ด Posaconazole แบบ delayed-release 300 mg วันละครั้งครับ",
    "Duration of Maintenance Treatment": "กินครบ 7 วันแล้วก่อนมาวันนี้ครับ",
    "Planned Follow-up": "อีก 14 วันครับ",
    "Swallowing Ability": "กลืนยาทั้งเม็ดได้ครับ",
    "Oral Intake": "กินอาหารได้เพียงพอครับ",
    "Known Drug Allergy": "เท่าที่รู้ไม่แพ้ยาอะไรครับ"
   },
   "feedback": "end"
  },
  "RXR-002": {
   "who": "woman-mid",
   "look": 1,
   "mood": "thinking",
   "place": "shop",
   "speaker": "patient",
   "opening": [
    "กินยาก่อนอาหารเช้าสม่ำเสมอค่ะ อยากให้ช่วยดูว่ายารอบนี้ใช้ต่อจากยาเดิมได้ไหม",
    "I always take my medicine before breakfast. Could you check if this supply can follow on from my old one?"
   ],
   "source": "ผู้ป่วยแจ้งว่ารับประทานยาก่อนอาหารเช้าอย่างสม่ำเสมอ และต้องการตรวจสอบว่ายาที่ได้รับในครั้งนี้สามารถใช้ต่อจากยาเดิมได้หรือไม่",
   "first": [
    "Current Levothyroxine Dose",
    "Duration of Current Dose",
    "Known Drug Allergy"
   ],
   "sayTh": {
    "Age": "45 ปีค่ะ",
    "Current Levothyroxine Dose": "กิน Levothyroxine 75 mcg วันละครั้งค่ะ",
    "Duration of Current Dose": "กินขนาดนี้มา 8 เดือนแล้วค่ะ",
    "Pregnancy Status": "ไม่ได้ท้องค่ะ",
    "Current Symptoms": "ไม่มีค่ะ ไม่เพลีย ไม่หนาวง่าย ไม่ท้องผูก ไม่ใจสั่น",
    "Other Regular Medication": "ไม่มีค่ะ",
    "Known Drug Allergy": "เท่าที่รู้ไม่แพ้ยาอะไรค่ะ"
   },
   "feedback": "end"
  },
  "RXR-003": {
   "who": "woman-mid",
   "look": 2,
   "mood": "neutral",
   "place": "shop",
   "speaker": "patient",
   "opening": [
    "วันนี้มาตรวจตามนัดค่ะ อาการปวดข้อกับข้อฝืดตอนเช้าลดลงแล้ว",
    "I am here for my check-up. My joint pain and morning stiffness are better."
   ],
   "source": "มีอาการปวดข้อกับข้อฝืดตอนเช้าลดลงหลังได้รับ Methotrexate ผู้ป่วยใช้ Methotrexate ขนาดรวม 10 mg ในวันจันทร์ของทุกสัปดาห์ ร่วมกับ Folic Acid 5 mg ในวันอังคารของทุกสัปดาห์มาเป็นเวลา 6 เดือน วันนี้มาตรวจติดตามตามนัด",
   "first": [
    "Previous Methotrexate Regimen",
    "Previous Folic Acid Regimen",
    "Known Drug Allergy"
   ],
   "sayTh": {
    "Age": "52 ปีค่ะ",
    "Previous Methotrexate Regimen": "กิน Methotrexate 10 mg สัปดาห์ละครั้ง ทุกวันจันทร์ค่ะ",
    "Previous Folic Acid Regimen": "กิน Folic Acid 5 mg สัปดาห์ละครั้ง ทุกวันอังคารค่ะ",
    "Duration of Current Regimen": "กินแบบนี้มา 6 เดือนแล้วค่ะ",
    "Pregnancy Status": "ไม่ได้ท้องค่ะ",
    "Other Regular Medication": "เท่าที่บันทึกไว้ไม่มียาประจำอย่างอื่นค่ะ",
    "Known Drug Allergy": "เท่าที่รู้ไม่แพ้ยาอะไรค่ะ"
   },
   "feedback": "end"
  },
  "RXR-004": {
   "who": "man-mid",
   "look": 0,
   "mood": "thinking",
   "place": "shop",
   "speaker": "patient",
   "opening": [
    "มารับยาประจำครับ แล้วก็มีใบสั่งยาอีกฉบับจากคลินิกโรคติดเชื้อมาให้ช่วยดู ใช้ร่วมกับยาประจำได้ไหม",
    "I am here for my regular medicine. I also have another prescription from the infectious disease clinic. Can I take it with my regular medicine?"
   ],
   "source": "วันนี้มาติดตามรับยาประจำที่คลินิกอายุรกรรม แพทย์สั่ง Simvastatin ขนาดเดิมเป็นเวลา 30 วัน ระหว่างทำ Medication Reconciliation ก่อนส่งมอบยา ผู้ป่วยนำใบสั่งยาอีกฉบับจากคลินิกโรคติดเชื้อมาให้ตรวจสอบ พบว่าได้รับ Clarithromycin สำหรับการติดเชื้อทางเดินหายใจที่มีข้อบ่งชี้ตามผลประเมินของแพทย์ผู้รักษา โดยมีกำหนดเริ่มยาวันนี้ ทีมโรคติดเชื้อได้ประเมินและเลือก Clarithromycin ตามข้อมูลทางคลินิกและความเหมาะสมของเชื้อ ผู้ป่วยยังไม่ได้รับประทาน Clarithromycin และต้องการทราบว่าสามารถใช้ร่วมกับยาประจำได้หรือไม่",
   "first": [
    "Current Statin",
    "New Medication from Another Clinic",
    "Known Drug Allergy"
   ],
   "sayTh": {
    "Age": "59 ปีครับ",
    "Chronic Diagnosis": "ไขมันในเลือดผิดปกติครับ",
    "Current Statin": "กิน Simvastatin 20 mg ก่อนนอนครับ",
    "Duration of Statin Therapy": "กินมา 2 ปีแล้วครับ",
    "New Medication from Another Clinic": "Clarithromycin 500 mg กินทุก 12 ชั่วโมง นาน 7 วันครับ",
    "New Medication Start Date": "เริ่มวันนี้ครับ วันที่ 13 ธันวาคม",
    "Clarithromycin Exposure": "ยังไม่ได้กินเลยครับ",
    "Current Muscle Symptoms": "ไม่มีครับ ไม่ปวดกล้ามเนื้อ ไม่อ่อนแรง ปัสสาวะสีไม่เข้ม",
    "Other Regular Medication": "เท่าที่บันทึกไว้ไม่มียาประจำอย่างอื่นครับ",
    "Known Drug Allergy": "เท่าที่รู้ไม่แพ้ยาอะไรครับ"
   },
   "feedback": "end"
  },
  "QD-001": {
   "who": "pharmacist",
   "look": 0,
   "mood": "neutral",
   "place": "shop",
   "speaker": "staff",
   "opening": [
    "แต่ละข้อแยกจากกัน ทำทีละข้อได้เลย",
    "Each question stands alone. Take them one at a time."
   ],
   "source": "ข้อแต่ละข้อเป็นอิสระต่อกัน",
   "first": [],
   "sayTh": {},
   "feedback": "end"
  },
  "QD-002": {
   "who": "pharmacist",
   "look": 1,
   "mood": "neutral",
   "place": "shop",
   "speaker": "staff",
   "opening": [
    "แต่ละข้อแยกจากกัน ทำทีละข้อได้เลย",
    "Each question stands alone. Take them one at a time."
   ],
   "source": "ข้อแต่ละข้อเป็นอิสระต่อกัน",
   "first": [],
   "sayTh": {},
   "feedback": "end"
  },
  "CD-001": {
   "who": "pharmacist",
   "look": 0,
   "mood": "neutral",
   "place": "shop",
   "speaker": "staff",
   "opening": [
    "มีผู้ป่วยสมมติ 3 ราย แต่ละข้อแยกจากกัน ใช้ข้อมูลในโจทย์ของข้อนั้น",
    "There are 3 fictional patients. Each question stands alone, so use the data given in that question."
   ],
   "source": "ผู้ป่วยสมมติ 3 ราย แต่ละข้อเป็นอิสระต่อกัน ใช้ข้อมูลที่กำหนดในโจทย์ของข้อนั้น",
   "first": [],
   "sayTh": {},
   "feedback": "end"
  },
  "CD-002": {
   "who": "pharmacist",
   "look": 1,
   "mood": "neutral",
   "place": "shop",
   "speaker": "staff",
   "opening": [
    "มีผู้ป่วยสมมติ 3 ราย แต่ละข้อแยกจากกัน คำนวณตามแผนการรักษาที่กำหนด",
    "There are 3 fictional patients. Each question stands alone. Calculate from the treatment plan given."
   ],
   "source": "ผู้ป่วยสมมติ 3 ราย แต่ละข้อเป็นอิสระต่อกัน โดยเน้น electrolyte replacement และการคำนวณขนาดยาตามแผนการรักษาที่กำหนด",
   "first": [],
   "sayTh": {},
   "feedback": "end"
  },
  "CS-001": {
   "who": "pharmacist",
   "look": 2,
   "mood": "neutral",
   "place": "shop",
   "speaker": "staff",
   "opening": [
    "มีผู้ป่วยสมมติ 3 ราย แต่ละรายมีปัญหาจากการใช้ยาหลายอย่าง เลือกเรื่องที่ควรจัดการก่อน",
    "There are 3 fictional patients, each with several problems from their medicines. Choose what to deal with first."
   ],
   "source": "ผู้ป่วยสมมติ 3 ราย แต่ละรายมีปัญหาจากการใช้ยาหลายประการ ผู้เล่นต้องเลือกปัญหาที่ควรได้รับการจัดการก่อน",
   "first": [],
   "sayTh": {},
   "feedback": "end"
  },
  "CS-002": {
   "who": "pharmacist",
   "look": 3,
   "mood": "neutral",
   "place": "shop",
   "speaker": "staff",
   "opening": [
    "มีผู้ป่วยสมมติ 3 ราย เลือกคำพูดที่เหมาะที่สุดสำหรับแต่ละราย",
    "There are 3 fictional patients. Choose the best thing to say to each one."
   ],
   "source": "ผู้ป่วยสมมติ 3 รายในสถานการณ์ที่พบได้บ่อยในห้องยาและร้านยา โดยผู้เล่นต้องเลือกคำพูดที่เหมาะสมที่สุดสำหรับผู้ป่วยแต่ละราย",
   "first": [],
   "sayTh": {},
   "feedback": "end"
  },
  "CS-003": {
   "who": "pharmacist",
   "look": 0,
   "mood": "neutral",
   "place": "shop",
   "speaker": "staff",
   "opening": [
    "มีผู้ป่วยสมมติ 3 ราย แต่ละข้อแยกจากกัน ชื่อ ประวัติยา อาการ และผลตรวจแต่งขึ้นเพื่อการเรียน",
    "There are 3 fictional patients. Each question stands alone. Names, medicine histories, symptoms and test results are made up for learning."
   ],
   "source": "สถานการณ์ผู้ป่วยสมมติ 3 ราย แต่ละข้อเป็นอิสระต่อกัน ชื่อ ประวัติยา อาการ และผลตรวจแต่งขึ้นเพื่อการศึกษา",
   "first": [],
   "sayTh": {},
   "feedback": "end"
  },
  "CS-004": {
   "who": "pharmacist",
   "look": 1,
   "mood": "neutral",
   "place": "shop",
   "speaker": "staff",
   "opening": [
    "มีผู้ป่วยสมมติ 3 ราย แต่ละข้อแยกจากกัน ชื่อ ประวัติยา อาการ และผลตรวจแต่งขึ้นเพื่อการเรียน",
    "There are 3 fictional patients. Each question stands alone. Names, medicine histories, symptoms and test results are made up for learning."
   ],
   "source": "สถานการณ์ผู้ป่วยสมมติ 3 ราย แต่ละข้อเป็นอิสระต่อกัน ชื่อ ประวัติยา อาการ และผลตรวจแต่งขึ้นเพื่อการศึกษา",
   "first": [],
   "sayTh": {},
   "feedback": "end"
  },
  "QD-003": {
   "who": "pharmacist",
   "look": 2,
   "mood": "neutral",
   "place": "shop",
   "speaker": "staff",
   "opening": [
    "แต่ละข้อแยกจากกัน ข้อมูลผู้ป่วยเป็นเรื่องสมมติ",
    "Each question stands alone. The patient details are fictional."
   ],
   "source": "ข้อแต่ละข้อเป็นอิสระต่อกัน สถานการณ์และข้อมูลผู้ป่วยเป็นข้อมูลสมมติ",
   "first": [],
   "sayTh": {},
   "feedback": "end"
  },
  "QD-004": {
   "who": "pharmacist",
   "look": 3,
   "mood": "neutral",
   "place": "shop",
   "speaker": "staff",
   "opening": [
    "แต่ละข้อแยกจากกัน ข้อมูลผู้ป่วยเป็นเรื่องสมมติ",
    "Each question stands alone. The patient details are fictional."
   ],
   "source": "ข้อแต่ละข้อเป็นอิสระต่อกัน สถานการณ์และข้อมูลผู้ป่วยเป็นข้อมูลสมมติ",
   "first": [],
   "sayTh": {},
   "feedback": "end"
  },
  "AWS-001": {
   "who": "man-mid",
   "look": 1,
   "mood": "worried",
   "place": "ward",
   "speaker": "patient",
   "opening": [
    "มือสั่น เหงื่อออกมาก ใจสั่น แล้วก็กระสับกระส่ายครับ",
    "My hands are shaking, I am sweating a lot, my heart is pounding and I feel restless."
   ],
   "source": "อาการมือสั่น เหงื่อออกมาก ใจสั่น และกระสับกระส่าย",
   "first": [
    "Chief Complaint",
    "Alcohol Consumption History",
    "Recent Alcohol Consumption"
   ],
   "sayTh": {
    "Age": "56 ปีครับ",
    "Chief Complaint": "มือสั่น เหงื่อออกมาก ใจสั่นครับ",
    "Alcohol Consumption History": "ดื่มเยอะทุกวันมาหลายปีแล้วครับ",
    "Recent Alcohol Consumption": "ช่วง 36 ชั่วโมงที่ผ่านมาดื่มน้อยลงมากครับ",
    "Past Medical History": "ตับแข็งจากแอลกอฮอล์ครับ",
    "Previous Withdrawal Complication": "ญาติบอกว่าเมื่อ 2 ปีก่อนผมเคยชักหลังหยุดดื่มครับ"
   },
   "feedback": "end"
  },
  "DIAR-001": {
   "who": "woman-young",
   "look": 3,
   "mood": "worried",
   "place": "shop",
   "speaker": "patient",
   "opening": [
    "ถ่ายเหลวเป็นน้ำ 5 ครั้งตั้งแต่เมื่อคืนค่ะ พรุ่งนี้มีสอบ เลยอยากได้ยาหยุดถ่าย",
    "I have had watery diarrhea 5 times since last night. I have an exam tomorrow, so I would like something to stop it."
   ],
   "source": "ถ่ายเหลวเป็นน้ำ 5 ครั้งตั้งแต่เมื่อคืน หลังรับประทานอาหารริมทางเมื่อวานเย็น มีปวดบิดท้องเล็กน้อยก่อนถ่าย ไม่มีมูกเลือดปน ไม่มีไข้ ยังดื่มน้ำและรับประทานอาหารอ่อนได้ ปัสสาวะออกปกติ ไม่มีโรคประจำตัว ไม่ได้ตั้งครรภ์ และพรุ่งนี้มีสอบจึงอยากได้ยาหยุดถ่าย",
   "first": [
    "Onset",
    "Stool",
    "Drug Allergy"
   ],
   "sayTh": {
    "Age": "24 ปีค่ะ",
    "Onset": "ประมาณ 14 ชั่วโมงแล้วค่ะ เริ่มหลังกินอาหารริมทางเมื่อวานเย็น",
    "Stool": "ถ่ายเหลวเป็นน้ำ 5 ครั้งค่ะ ไม่มีมูกเลือดปน ปวดบิดท้องเล็กน้อยก่อนถ่าย",
    "Pregnancy": "ไม่ได้ท้องค่ะ",
    "Drug Allergy": "เท่าที่รู้ไม่แพ้ยาอะไรค่ะ",
    "Current Medication": "ไม่ได้กินยาอะไรอยู่ค่ะ ไม่มีโรคประจำตัว"
   },
   "feedback": "end"
  },
  "AR-001": {
   "who": "man-young",
   "look": 0,
   "mood": "tired",
   "place": "shop",
   "speaker": "patient",
   "opening": [
    "จามติดกัน คัดจมูก น้ำมูกใส คันจมูกคันตา เกือบทุกวันมา 2 เดือนแล้วครับ",
    "I have been sneezing a lot, with a blocked and runny nose and itchy nose and eyes, almost every day for 2 months."
   ],
   "source": "มีอาการจามติดกัน คัดจมูก น้ำมูกใส คันจมูกและคันตา เกือบทุกวันมา 2 เดือน",
   "first": [
    "Symptom Frequency",
    "Current Medication",
    "Drug Allergy"
   ],
   "sayTh": {
    "Age": "30 ปีครับ",
    "Symptom Frequency": "เป็นเกิน 4 วันต่อสัปดาห์ครับ เป็นมา 8 สัปดาห์แล้ว",
    "Impact": "นอนไม่สนิทครับ แล้วก็รบกวนการทำงานด้วย",
    "Past Medical History": "ความดันสูงครับ",
    "Current Medication": "กิน Amlodipine 5 mg วันละครั้งครับ แล้วก็พ่นจมูกด้วย Oxymetazoline 0.05% วันละ 3 ครั้งมา 10 วัน พอหยุดพ่นแล้วคัดจมูกกว่าเดิม",
    "Drug Allergy": "เท่าที่รู้ไม่แพ้ยาอะไรครับ",
    "Asthma Symptoms": "ไม่มีครับ ไม่มีเสียงหวีด ไม่ไอกลางคืน",
    "Occupation": "ทำงานออฟฟิศครับ ขับรถไปทำงานทุกวัน"
   },
   "openingWords": [
    "น้ำมูก",
    "มีน้ำมูก",
    "คัดจมูก",
    "จาม",
    "คันจมูก",
    "คันตา",
    "runny nose",
    "stuffy",
    "blocked nose",
    "sneezing",
    "itchy nose",
    "itchy eyes"
   ],
   "feedback": "end"
  },
  "DENG-001": {
   "who": "woman-young",
   "look": 0,
   "mood": "tired",
   "place": "shop",
   "speaker": "patient",
   "opening": [
    "ไข้สูงมา 2 วันค่ะ ปวดหัว ปวดกระบอกตา ปวดเมื่อยตัว เพื่อนแนะนำให้ซื้อ Ibuprofen เพราะลดไข้ได้เร็ว",
    "I have had a high fever for 2 days, with a headache, pain behind my eyes and aching muscles. A friend told me to buy ibuprofen because it brings a fever down fast."
   ],
   "source": "มีไข้สูง 2 วัน ปวดศีรษะ ปวดกระบอกตา และปวดเมื่อยกล้ามเนื้อ แพทย์ที่คลินิกตรวจพบ NS1 antigen ให้ผลบวกและให้ดูแลตัวเองที่บ้านพร้อมนัดตรวจเลือดซ้ำ เพื่อนแนะนำให้ซื้อ Ibuprofen เพราะลดไข้ได้เร็ว",
   "first": [
    "Day of Illness",
    "Current Medication",
    "Drug Allergy"
   ],
   "sayTh": {
    "Age": "19 ปีค่ะ",
    "Day of Illness": "วันนี้เป็นวันที่ 2 ค่ะ",
    "Warning Signs": "ตอนนี้ยังไม่มีค่ะ",
    "Drug Allergy": "เท่าที่รู้ไม่แพ้ยาอะไรค่ะ",
    "Current Medication": "ไม่ได้กินยาอะไรอยู่ค่ะ"
   },
   "feedback": "each"
  },
  "PAIN-001": {
   "who": "man-old",
   "look": 2,
   "mood": "pain",
   "place": "shop",
   "speaker": "patient",
   "opening": [
    "ปวดเข่าทั้งสองข้างมา 2 ปีแล้วครับ ช่วงนี้ปวดมากขึ้น กำลังจะซื้อ Ibuprofen เพิ่ม",
    "Both my knees have hurt for 2 years. The pain is worse now, so I am about to buy ibuprofen as well."
   ],
   "source": "ปวดเข่าทั้งสองข้างจาก Knee osteoarthritis มานาน 2 ปี ช่วงนี้ปวดมากขึ้น รับประทาน Paracetamol 500 mg ครั้งละ 2 เม็ด วันละ 4 ครั้ง และเพิ่งเป็นหวัดจึงซื้อยาแก้หวัดสูตรผสมมารับประทานวันละ 2 ครั้ง มีโรคความดันโลหิตสูง เคยเป็นแผลในกระเพาะอาหารเมื่อ 3 ปีก่อน ตอนนี้กำลังจะซื้อ Ibuprofen เพิ่ม",
   "first": [
    "Current Medication",
    "Past Medical History",
    "Drug Allergy"
   ],
   "sayTh": {
    "Age": "66 ปีครับ",
    "Past Medical History": "ความดันสูงครับ แล้วก็เคยเป็นแผลในกระเพาะเมื่อ 3 ปีก่อน หายแล้ว",
    "Drug Allergy": "เท่าที่รู้ไม่แพ้ยาอะไรครับ",
    "Current Medication": "กิน Enalapril 10 mg วันละครั้งครับ แล้วก็ Paracetamol 500 mg ครั้งละ 2 เม็ด วันละ 4 ครั้ง เพิ่งเป็นหวัดเลยซื้อยาแก้หวัดสูตรผสมมากินด้วย วันละ 2 ครั้ง",
    "Alcohol": "นานๆ ทีครับ"
   },
   "openingWords": [
    "เป็นมานาน",
    "เป็นมานานแค่ไหน",
    "เป็นมานานเท่าไร",
    "เป็นมากี่วัน",
    "เป็นมากี่เดือน",
    "เป็นมากี่",
    "เป็นมาตั้งแต่",
    "กี่วันแล้ว",
    "นานแค่ไหน",
    "นานหรือยัง",
    "มานานเท่าไร",
    "มากี่ชั่วโมง",
    "มากี่วัน",
    "มากี่สัปดาห์",
    "มากี่อาทิตย์",
    "มากี่เดือน",
    "มากี่ปี",
    "ตั้งแต่เมื่อ",
    "เริ่มเมื่อ",
    "เริ่มตั้งแต่",
    "เริ่มเป็น",
    "เริ่มมีอาการ",
    "how long",
    "since when",
    "when did it start"
   ],
   "feedback": "end"
  },
  "UTI-001": {
   "who": "woman-young",
   "look": 1,
   "mood": "pain",
   "place": "shop",
   "speaker": "patient",
   "opening": [
    "ปัสสาวะแสบขัด ปัสสาวะบ่อย แล้วก็ปวดหน่วงๆ ที่ท้องน้อยมา 1 วันแล้วค่ะ",
    "It burns when I pass urine, I go often, and my lower belly has ached for 1 day."
   ],
   "source": "มีอาการปัสสาวะแสบขัด ปัสสาวะบ่อย และปวดหน่วงบริเวณท้องน้อยมา 1 วัน",
   "first": [
    "Symptoms",
    "Drug Allergy",
    "Current Medication"
   ],
   "sayTh": {
    "Age": "28 ปีค่ะ",
    "Symptoms": "ปัสสาวะแสบขัด ปัสสาวะบ่อย ปวดหน่วงท้องน้อยมา 1 วันค่ะ",
    "Flank Pain": "ไม่มีค่ะ",
    "Drug Allergy": "แพ้ยากลุ่ม Sulfonamide ค่ะ เคยเป็นผื่น",
    "Current Medication": "กินยาคุมกำเนิดชนิดฮอร์โมนรวมทุกวันค่ะ",
    "Recent Antibiotic Use": "ไม่ได้ใช้เลยค่ะในช่วง 3 เดือนที่ผ่านมา"
   },
   "feedback": "end"
  },
  "SMK-001": {
   "who": "man-mid",
   "look": 2,
   "mood": "neutral",
   "place": "ward",
   "speaker": "patient",
   "opening": [
    "อยากเลิกบุหรี่ภายในเดือนนี้ครับ เพราะลูกเพิ่งเกิด",
    "I want to quit smoking this month because my baby was just born."
   ],
   "source": "ต้องการเลิกบุหรี่ภายในเดือนนี้เพราะลูกเพิ่งเกิด",
   "first": [
    "Cigarettes per Day",
    "Past Medical History",
    "Current Medication"
   ],
   "sayTh": {
    "Age": "45 ปีครับ",
    "Cigarettes per Day": "วันละ 20 มวนครับ สูบมา 25 ปีแล้ว",
    "Time to First Cigarette": "ภายใน 5 นาทีหลังตื่นนอนครับ",
    "Previous Quit Attempts": "เคย 1 ครั้งครับ หยุดเองแบบหักดิบ แต่กลับไปสูบภายใน 3 วัน",
    "Past Medical History": "ความดันสูงครับ ตอนนี้ควบคุมได้",
    "Current Medication": "กิน Losartan 50 mg วันละครั้งครับ",
    "Psychiatric or Seizure History": "ไม่มีครับ ไม่เคยเป็นโรคจิตเวช ไม่เคยชัก",
    "Caffeine": "กาแฟวันละ 3 แก้วครับ"
   },
   "openingWords": [
    "อยากเลิก",
    "ทำไมถึงอยากเลิก",
    "ทำไมอยากเลิก",
    "เลิกเมื่อไร",
    "want to quit",
    "want to stop",
    "quit date"
   ],
   "feedback": "end"
  },
  "GOUT-001": {
   "who": "man-mid",
   "look": 3,
   "mood": "pain",
   "place": "ward",
   "speaker": "patient",
   "opening": [
    "ปวด บวม แดง ร้อนที่โคนนิ้วหัวแม่เท้าขวาครับ เป็นขึ้นมาทันทีตั้งแต่เมื่อคืน",
    "The joint at the base of my right big toe is painful, swollen, red and hot. It came on suddenly last night."
   ],
   "source": "มีอาการปวด บวม แดง ร้อน ที่ข้อโคนนิ้วหัวแม่เท้าขวาอย่างเฉียบพลันตั้งแต่เมื่อคืน",
   "first": [
    "Affected Joint",
    "Flares in Past 12 Months",
    "Current Medication"
   ],
   "sayTh": {
    "Age": "52 ปีครับ",
    "Affected Joint": "ข้อโคนนิ้วหัวแม่เท้าขวาครับ เป็นมา 12 ชั่วโมงแล้ว",
    "Flares in Past 12 Months": "ปีนี้เป็นแบบนี้มาแล้ว 3 ครั้งครับ",
    "Current Medication": "กิน Hydrochlorothiazide 25 mg วันละครั้งครับ ยังไม่เคยได้ยาลดกรดยูริก",
    "Cardiovascular Disease": "ไม่มีโรคหัวใจและหลอดเลือดครับ มีแต่ความดันสูง ไม่เคยเป็นแผลในกระเพาะ",
    "Drug Allergy": "เท่าที่รู้ไม่แพ้ยาอะไรครับ"
   },
   "words": {
    "Current Medication": [
     "ยาลดกรดยูริก",
     "ยาลดกรด",
     "ยาเกาต์",
     "ยาเก๊าต์",
     "urate-lowering",
     "gout medicine"
    ]
   },
   "feedback": "end"
  },
  "PREG-001": {
   "who": "pregnant",
   "look": 0,
   "mood": "neutral",
   "place": "shop",
   "speaker": "patient",
   "opening": [
    "เพิ่งรู้ว่าท้องเมื่อสัปดาห์ก่อนค่ะ มาฝากครรภ์ครั้งแรก",
    "I found out last week that I am pregnant. This is my first antenatal visit."
   ],
   "source": "เพิ่งทราบว่าตั้งครรภ์เมื่อสัปดาห์ก่อน มาฝากครรภ์ครั้งแรก",
   "first": [
    "Pregnancy",
    "Past Medical History",
    "Current Medication"
   ],
   "sayTh": {
    "Age": "32 ปีค่ะ",
    "Pregnancy": "ท้องแรกค่ะ ตอนนี้ 8 สัปดาห์",
    "Past Medical History": "ความดันสูงเรื้อรังมา 3 ปีค่ะ",
    "Current Medication": "กิน Enalapril 10 mg วันละครั้งค่ะ แล้วก็ซื้อ Ibuprofen 400 mg กินเองเวลาปวดหัว",
    "Supplements": "ยังไม่ได้กินวิตามินเสริมค่ะ",
    "Drug Allergy": "เท่าที่รู้ไม่แพ้ยาอะไรค่ะ"
   },
   "feedback": "each"
  },
  "HP-001": {
   "who": "woman-mid",
   "look": 0,
   "mood": "pain",
   "place": "shop",
   "speaker": "patient",
   "opening": [
    "ปวดแสบท้องช่วงท้องว่างมา 2 เดือนแล้วค่ะ",
    "I have had a burning stomach pain on an empty stomach for 2 months."
   ],
   "source": "มีอาการปวดแสบท้องช่วงท้องว่างมา 2 เดือน",
   "first": [
    "Current Medication",
    "Drug Allergy",
    "Previous H. pylori Treatment"
   ],
   "sayTh": {
    "Age": "40 ปีค่ะ",
    "Previous H. pylori Treatment": "ยังไม่เคยรักษาค่ะ",
    "Drug Allergy": "เท่าที่รู้ไม่แพ้ยาอะไรค่ะ ไม่แพ้ Penicillin ด้วย",
    "Previous Macrolide Use": "เคยได้ Clarithromycin เมื่อ 1 ปีก่อนค่ะ ตอนรักษาไซนัสอักเสบ",
    "Current Medication": "กิน Calcium carbonate 1,250 mg กับ Ferrous sulfate 200 mg ทุกเช้าค่ะ",
    "Alcohol": "ดื่มเวลาเข้าสังคมช่วงวันหยุดสุดสัปดาห์ค่ะ",
    "Pregnancy": "ไม่ได้ท้องค่ะ"
   },
   "openingWords": [
    "เป็นมานาน",
    "เป็นมานานแค่ไหน",
    "เป็นมานานเท่าไร",
    "เป็นมากี่วัน",
    "เป็นมากี่เดือน",
    "เป็นมากี่",
    "เป็นมาตั้งแต่",
    "กี่วันแล้ว",
    "นานแค่ไหน",
    "นานหรือยัง",
    "มานานเท่าไร",
    "มากี่ชั่วโมง",
    "มากี่วัน",
    "มากี่สัปดาห์",
    "มากี่อาทิตย์",
    "มากี่เดือน",
    "มากี่ปี",
    "ตั้งแต่เมื่อ",
    "เริ่มเมื่อ",
    "เริ่มตั้งแต่",
    "เริ่มเป็น",
    "เริ่มมีอาการ",
    "how long",
    "since when",
    "when did it start"
   ],
   "feedback": "end"
  },
  "TB-001": {
   "who": "man-mid",
   "look": 0,
   "mood": "tired",
   "place": "ward",
   "speaker": "patient",
   "opening": [
    "ไอมีเสมหะมา 4 สัปดาห์แล้วครับ น้ำหนักลด 4 kg แล้วก็มีไข้ต่ำๆ ช่วงเย็น",
    "I have been coughing up phlegm for 4 weeks. I have lost 4 kg and I get a low fever in the evening."
   ],
   "source": "ไอมีเสมหะนาน 4 สัปดาห์ น้ำหนักลด 4 kg และมีไข้ต่ำ ๆ ช่วงเย็น",
   "first": [
    "Past Medical History",
    "Current Medication",
    "Drug Allergy"
   ],
   "sayTh": {
    "Age": "48 ปีครับ",
    "Past Medical History": "เบาหวานชนิดที่ 2 ครับ",
    "Current Medication": "กิน Metformin 1,000 mg วันละ 2 ครั้ง กับ Gliclazide 80 mg วันละ 2 ครั้งครับ",
    "Alcohol": "ดื่มเกือบทุกวันครับ",
    "Drug Allergy": "เท่าที่รู้ไม่แพ้ยาอะไรครับ"
   },
   "openingWords": [
    "เป็นมานาน",
    "เป็นมานานแค่ไหน",
    "เป็นมานานเท่าไร",
    "เป็นมากี่วัน",
    "เป็นมากี่เดือน",
    "เป็นมากี่",
    "เป็นมาตั้งแต่",
    "กี่วันแล้ว",
    "นานแค่ไหน",
    "นานหรือยัง",
    "มานานเท่าไร",
    "มากี่ชั่วโมง",
    "มากี่วัน",
    "มากี่สัปดาห์",
    "มากี่อาทิตย์",
    "มากี่เดือน",
    "มากี่ปี",
    "ตั้งแต่เมื่อ",
    "เริ่มเมื่อ",
    "เริ่มตั้งแต่",
    "เริ่มเป็น",
    "เริ่มมีอาการ",
    "how long",
    "since when",
    "when did it start"
   ],
   "feedback": "each"
  },
  "AF-001": {
   "who": "woman-old",
   "look": 1,
   "mood": "tired",
   "place": "ward",
   "speaker": "patient",
   "opening": [
    "ใจสั่นแล้วก็เหนื่อยง่ายขึ้นมา 1 สัปดาห์แล้วค่ะ",
    "For 1 week my heart has been pounding and I have been getting tired more easily."
   ],
   "source": "มีอาการใจสั่นและเหนื่อยง่ายขึ้นมา 1 สัปดาห์",
   "first": [
    "Past Medical History",
    "Current Medication",
    "Drug Allergy"
   ],
   "sayTh": {
    "Age": "82 ปีค่ะ",
    "Past Medical History": "ความดันสูงกับเบาหวานชนิดที่ 2 ค่ะ",
    "History of Stroke, TIA, Heart Failure or Vascular Disease": "ไม่เคยค่ะ",
    "Current Medication": "กิน Amlodipine 5 mg วันละครั้ง Metformin 500 mg วันละ 2 ครั้ง แล้วก็ Ibuprofen 400 mg เวลาปวดเข่าค่ะ",
    "Drug Allergy": "เท่าที่รู้ไม่แพ้ยาอะไรค่ะ"
   },
   "openingWords": [
    "เป็นมานาน",
    "เป็นมานานแค่ไหน",
    "เป็นมานานเท่าไร",
    "เป็นมากี่วัน",
    "เป็นมากี่เดือน",
    "เป็นมากี่",
    "เป็นมาตั้งแต่",
    "กี่วันแล้ว",
    "นานแค่ไหน",
    "นานหรือยัง",
    "มานานเท่าไร",
    "มากี่ชั่วโมง",
    "มากี่วัน",
    "มากี่สัปดาห์",
    "มากี่อาทิตย์",
    "มากี่เดือน",
    "มากี่ปี",
    "ตั้งแต่เมื่อ",
    "เริ่มเมื่อ",
    "เริ่มตั้งแต่",
    "เริ่มเป็น",
    "เริ่มมีอาการ",
    "how long",
    "since when",
    "when did it start"
   ],
   "feedback": "each"
  },
  "HF-001": {
   "who": "man-old",
   "look": 3,
   "mood": "tired",
   "place": "ward",
   "speaker": "patient",
   "opening": [
    "เดินขึ้นบันได 1 ชั้นก็เหนื่อยแล้วครับ ขาก็บวมเล็กน้อย",
    "I get tired walking up 1 flight of stairs, and my legs are a little swollen."
   ],
   "source": "เหนื่อยง่ายเมื่อเดินขึ้นบันได 1 ชั้น และขาบวมเล็กน้อย",
   "first": [
    "Current Medication",
    "Drug Allergy"
   ],
   "sayTh": {
    "Age": "64 ปีครับ",
    "Current Medication": "เป็นความดันสูงกับเบาหวานชนิดที่ 2 ครับ กิน Enalapril 10 mg วันละ 2 ครั้ง Furosemide 40 mg วันละครั้ง Diltiazem 60 mg วันละ 3 ครั้ง Metformin 500 mg วันละ 2 ครั้ง แล้วก็ซื้อ Naproxen 250 mg กินเองเวลาปวดหลัง",
    "Drug Allergy": "เท่าที่รู้ไม่แพ้ยาอะไรครับ"
   },
   "words": {
    "Current Medication": [
     "โรคประจำตัว",
     "ประวัติโรค",
     "ประวัติเจ็บป่วย",
     "ประวัติการเจ็บป่วย",
     "เคยป่วย",
     "เคยเป็นอะไร",
     "เคยเป็นโรค",
     "มีโรคอะไร",
     "เป็นโรคอะไร",
     "โรคความดัน",
     "เป็นความดัน",
     "ความดันสูงไหม",
     "เบาหวาน",
     "เป็นเบาหวาน",
     "โรคเบาหวาน",
     "โรคไต",
     "โรคหัวใจ",
     "โรคตับ",
     "โรคกระเพาะ",
     "แผลในกระเพาะ",
     "medical condition",
     "long-term condition",
     "medical history",
     "past history",
     "underlying",
     "chronic disease",
     "diabetes",
     "hypertension",
     "high blood pressure",
     "kidney disease",
     "heart disease",
     "liver disease",
     "stomach ulcer",
     "peptic ulcer"
    ]
   },
   "feedback": "each"
  }
 }
};
if(typeof window!=='undefined')window.MCSCaseMap=map;
if(typeof module!=='undefined')module.exports=map;
})();
