import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, unlink, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const project = fileURLToPath(new URL("../", import.meta.url));
const output = join(project, "portable-demo", "practice");
const source = JSON.parse(await readFile(join(project, "src", "reading-exercises.json"), "utf8"));
const check = process.argv.includes("--check");
const version = 1;
const clinicalBankVersion = 2;
const files = new Map();
const questionIds = new Set();

// Topic wording and pre-answer titles describe the situation without disclosing the clinical decision.
const families = [
  {exerciseId:"lab-conflicting-fields", id:"neonatal-care", title:"การใช้ยาในทารกแรกเกิด", summary:"ทบทวนการใช้ยาและการแปลข้อมูลติดตามในหอทารก", guideline:"NG195", document:"การดูแลทารกที่อาจมีการติดเชื้อ", titles:["การวางแผนยาในหอทารก","ผลตรวจจากหอทารก"]},
  {exerciseId:"ple-identify-evidence", id:"respiratory-care", title:"โรคปอดอุดกั้นเรื้อรัง (COPD)", summary:"ฝึกประเมินการใช้ยาสูดในชีวิตประจำวันของผู้ป่วย", guideline:"NG115", document:"โรคปอดอุดกั้นเรื้อรังในผู้ใหญ่", titles:["ผู้ป่วยกลับมาพร้อมเครื่องสูดยา","กลับไปใช้อุปกรณ์ที่บ้าน"]},
  {exerciseId:"chart-deidentify", id:"neurology-nutrition", title:"ระบบประสาทและภาวะโภชนาการ", summary:"พิจารณาประวัติ อาการทางระบบประสาท และบริบททางโภชนาการในหอผู้ป่วย", guideline:"CG100", document:"ภาวะแทรกซ้อนทางกายที่เกี่ยวข้องกับการดื่มสุรา", titles:["อาการเปลี่ยนไประหว่างอยู่ในหอผู้ป่วย","ประเมินผู้ป่วยเมื่อแรกรับ"]},
  {exerciseId:"skills-search", id:"infection-care", title:"โรคติดเชื้อผิวหนังและการใช้ยาปฏิชีวนะ", summary:"ฝึกให้คำแนะนำเรื่องการใช้ยาและติดตามอาการหลังเริ่มรักษา", guideline:"NG141", document:"การดูแลผู้ป่วยติดเชื้อผิวหนัง", titles:["ผู้ป่วยสอบถามเรื่องยาที่ได้รับ","ติดตามอาการระหว่างใช้ยา"]},
  {exerciseId:"skills-rash-sequence", id:"medication-allergy", title:"การแพ้ยาและอาการไม่พึงประสงค์", summary:"ประเมินข้อมูลอาการหลังเริ่มใช้ยาและการสื่อสารกับทีมรักษา", guideline:"CG183", document:"การประเมินและดูแลผู้ป่วยที่สงสัยแพ้ยา", titles:["อาการหลังเริ่มยาใหม่","ผู้ป่วยกลับมาพร้อมอาการทางผิวหนัง"]},
  {exerciseId:"ple-clinic-bp-follow-up", id:"hypertension", title:"การประเมินความดันโลหิตสูง", summary:"ฝึกพิจารณาค่าความดันที่คลินิกและข้อมูลที่ผู้ป่วยเก็บที่บ้าน", guideline:"NG136", document:"ความดันโลหิตสูงในผู้ใหญ่", titles:["ค่าความดันจากคลินิก","เตรียมบันทึกความดันที่บ้าน"]},
  {exerciseId:"cases-alcohol-clock", id:"alcohol-care", title:"ภาวะถอนสุรา", summary:"ทบทวนประวัติการดื่ม อาการปัจจุบัน และข้อมูลประกอบการประเมิน", guideline:"CG100", document:"ภาวะแทรกซ้อนทางกายที่เกี่ยวข้องกับการดื่มสุรา", titles:["ญาติพาผู้ป่วยมาขอคำปรึกษา","ผลเลือดระหว่างประเมินอาการ"]},
  {exerciseId:"lab-two-prescribers", id:"medication-safety", title:"โรคไบโพลาร์และความปลอดภัยของยา", summary:"ฝึกประเมินรายการยาและอาการที่ผู้ป่วยสังเกตระหว่างการรักษา", guideline:"CG185", document:"การประเมินและดูแลผู้ป่วยโรคไบโพลาร์", titles:["ใบสั่งยาจากอีกคลินิก","ผู้ป่วยมีอาการระหว่างใช้ยาเดิม"]}
];

function add(path, payload) {
  assert(!files.has(path), "Duplicate output: " + path);
  files.set(path, JSON.stringify(payload, null, 2) + "\n");
}
function safeReference(ref) {
  assert(typeof ref.label === "string" && ref.label.trim());
  const url = new URL(ref.url);
  assert(url.protocol === "https:" && !url.username && !url.password);
  return ref;
}
function buildForm(family, exercise, form, index, refs) {
  assert(form.title?.trim() && form.prompt?.trim());
  assert(Number.isInteger(form.correct) && form.correct >= 0 && form.correct < form.options.length);
  const options = form.options.map(option => option.text);
  const feedback = form.options.map(option => option.feedback);
  assert(options.length >= 2 && new Set(options).size === options.length);
  assert([...options, ...feedback].every(value => typeof value === "string" && value.trim()));
  assert(Array.isArray(form.refs) && form.refs.length > 0);
  const review = {
    topicId:family.id, exerciseId:exercise.id, title:form.title, correct:form.correct,
    feedback, refs:form.refs.map(safeReference), sourceId:exercise.sourceId, pages:exercise.pages
  };
  const question = {title:family.titles[index], prompt:form.prompt, options, refs};
  assert(question.title);
  const revision = JSON.stringify([clinicalBankVersion,exercise.id,form.variantId || "primary",question,review]);
  const id = "q-" + createHash("sha256").update(revision).digest("hex").slice(0,24);
  assert(!questionIds.has(id), "Duplicate question identifier");
  questionIds.add(id);
  add("questions/" + id + ".json", {version,id,...question});
  add("reviews/" + id + ".json", {version,id,...review});
  return id;
}

assert.deepEqual(source.map(exercise => exercise.id).sort(), families.map(family => family.exerciseId).sort());
const topics = [];
const byExerciseId = {};
for (const family of families) {
  const exercise = source.find(row => row.id === family.exerciseId);
  const forms = [exercise, ...(exercise.variants || [])];
  assert.equal(forms.length,family.titles.length, "Review pre-answer titles for changes in " + exercise.id);
  const refs = [safeReference({label:"NICE · " + family.document, url:"https://www.nice.org.uk/guidance/" + family.guideline.toLowerCase()})];
  if (family.id === "infection-care") {
    refs.push(safeReference({label:"อย. · เอกสารกำกับยาสำหรับประชาชน", url:new URL(exercise.refs[0].url).href.split("#")[0]}));
  }
  const ids = forms.map((form, index) => buildForm(family, exercise, form, index, refs));
  assert(ids.length >= 2);
  add("decks/" + family.id + ".json", {version,topicId:family.id,questionIds:ids});
  topics.push({id:family.id,title:family.title,summary:family.summary,familyCount:1,questionCount:ids.length,refs});
  byExerciseId[exercise.id] = family.id;
}
add("topics.json", {version,clinicalBankVersion,locale:"th-TH",familyCount:source.length,topics});
add("progress.json", {version,byExerciseId});

const stale = [];
for (const name of ["decks","questions","reviews"]) {
  const dir = join(output,name);
  let entries;
  try { entries=await readdir(dir,{withFileTypes:true}); }
  catch (error) { if (error.code === "ENOENT") continue; throw error; }
  const generatedName = name === "decks" ? /^[a-z0-9-]+\.json$/ : /^q-[0-9a-f]{24}\.json$/;
  for (const entry of entries) {
    const key = name + "/" + entry.name;
    if (entry.isFile() && generatedName.test(entry.name) && !files.has(key)) stale.push(key);
  }
}
for (const [key, content] of files) {
  const path = join(output,key);
  if (check) {
    assert.equal(await readFile(path,"utf8"),content,"Rebuild out-of-date practice file " + key);
  } else {
    await mkdir(dirname(path),{recursive:true});
    await writeFile(path,content,"utf8");
  }
}
if (check) assert.deepEqual(stale, [], "Retired practice files remain");
else for (const key of stale) await unlink(join(output,key));
console.log(families.length + " topics, " + questionIds.size + " questions and " + questionIds.size + " post-submission reviews " + (check ? "verified" : "built"));
