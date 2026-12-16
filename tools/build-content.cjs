#!/usr/bin/env node
'use strict';
// Builds the local practice content pack from tools/content-src/*.cjs.
//   node tools/build-content.cjs          validate and write clinical-practice/content/
//   node tools/build-content.cjs --check  validate and confirm the written files are current
// Practice content only. Competition questions and answers never belong here.
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'clinical-practice', 'content');
const SRC = path.join(__dirname, 'content-src');
const KEYS = ['A', 'B', 'C', 'D'];
const ICONS = ['search', 'baby', 'lungs', 'brain', 'bandage', 'capsule', 'heart', 'pulse', 'shield'];
const LEVELS = { 1: 'Basic', 2: 'Medium', 3: 'Advanced' };
// Absolute words hint that an option is wrong; keep them out of every option.
const BANNED = ['เสมอ', 'ทุกกรณี', 'ทุกราย', 'ทุกครั้ง', 'ไม่มีวัน', 'เด็ดขาด', 'ตลอดไป', 'แน่นอน', 'เท่านั้น', 'always', 'never', 'only'];
// Live Firestore catalog ids; local ids and orders must not collide with them.
const REMOTE_IDS = ['AWS-001', 'HTN-001', 'DM-001', 'ASTH-001', 'COPD-001', 'CELL-001', 'ADR-001', 'BIP-001', 'NEO-001', 'EPI-001', 'CALC-001',
  'RXR-001', 'RXR-002', 'RXR-003', 'RXR-004', 'QD-001', 'QD-002', 'QD-003', 'QD-004', 'CD-001', 'CD-002', 'CS-001', 'CS-002', 'CS-003', 'CS-004'];
const REMOTE_MAX_ORDER = 24;

const len = (s) => [...String(s)].length;
const fresh = (file) => { const p = path.join(SRC, file); delete require.cache[require.resolve(p)]; return require(p); };

function load() {
  return {
    sets: [...fresh('basic.cjs'), ...fresh('medium.cjs'), ...fresh('advanced.cjs')],
    placement: fresh('placement.cjs'),
  };
}

function optionProblems(where, options, problems) {
  if (!Array.isArray(options) || options.length !== 4) { problems.push(`${where}: needs 4 options`); return; }
  const marks = options.map((o) => o[o.length - 1]);
  const correct = marks.filter((m) => m === '*').length;
  if (correct !== 1) problems.push(`${where}: ${correct} correct options`);
  const idx = marks.indexOf('*');
  if (idx >= 0) {
    const mine = len(options[idx][0]);
    if (options.every((o, i) => i === idx || len(o[0]) < mine)) problems.push(`${where}: correct option ${KEYS[idx]} is the longest (${mine} chars)`);
  }
  const texts = new Set();
  options.forEach((o, i) => {
    const text = String(o[0] || '');
    if (!text.trim()) problems.push(`${where} ${KEYS[i]}: empty option`);
    if (texts.has(text)) problems.push(`${where} ${KEYS[i]}: duplicate option`);
    texts.add(text);
    const low = text.toLowerCase();
    for (const w of BANNED) {
      const hit = /^[a-z]+$/.test(w) ? new RegExp(`\\b${w}\\b`).test(low) : low.includes(w);
      if (hit) problems.push(`${where} ${KEYS[i]}: absolute word "${w}"`);
    }
    if (!['*', '!', ''].includes(o[o.length - 1])) problems.push(`${where} ${KEYS[i]}: bad mark`);
  });
}

function validate(src = load()) {
  const problems = [];
  const ids = new Set(), orders = new Set();
  for (const s of src.sets) {
    const at = s.id || '(no id)';
    if (!/^[-A-Za-z0-9_]+$/.test(s.id || '')) problems.push(`${at}: bad id`);
    if (ids.has(s.id) || REMOTE_IDS.includes(s.id)) problems.push(`${at}: duplicate id`);
    ids.add(s.id);
    if (!Number.isInteger(s.order) || s.order <= REMOTE_MAX_ORDER || orders.has(s.order)) problems.push(`${at}: bad or duplicate order`);
    orders.add(s.order);
    if (![1, 2, 3].includes(s.tier)) problems.push(`${at}: tier must be 1-3`);
    if (!ICONS.includes(s.icon)) problems.push(`${at}: unknown icon ${s.icon}`);
    if (!Number.isInteger(s.minutes) || s.minutes < 3 || s.minutes > 20) problems.push(`${at}: minutes`);
    for (const k of ['topic', 'title', 'summary', 'playerRole', 'profile', 'level']) if (typeof s[k] !== 'string' || !s[k].trim()) problems.push(`${at}: missing ${k}`);
    if (!Array.isArray(s.refs) || !s.refs.length) problems.push(`${at}: missing refs`);
    if (!Array.isArray(s.skillTags) || !s.skillTags.length) problems.push(`${at}: missing skillTags`);
    if (!Array.isArray(s.objectives) || !s.objectives.length) problems.push(`${at}: missing objectives`);
    if (!Array.isArray(s.table) || s.table.some((r) => !Array.isArray(r) || r.length !== 2 || !r[0] || !r[1])) problems.push(`${at}: table rows must be [label, value]`);
    if (!Array.isArray(s.flashcards) || s.flashcards.length < 3 || s.flashcards.some((f) => !f[0] || !f[1])) problems.push(`${at}: needs 3+ flashcards`);
    if (!Array.isArray(s.questions) || s.questions.length < 4) problems.push(`${at}: needs 4+ questions`);
    (s.questions || []).forEach((q, n) => {
      const where = `${at} Q${n + 1}`;
      for (const k of ['domain', 'stem', 'explanation']) if (typeof q[k] !== 'string' || !q[k].trim()) problems.push(`${where}: missing ${k}`);
      if (typeof q.newInfo !== 'string') problems.push(`${where}: newInfo must be a string`);
      if (!Array.isArray(q.refs) || !q.refs.length || q.refs.some((r) => !Number.isInteger(r) || r < 0 || r >= s.refs.length)) problems.push(`${where}: refs out of range`);
      optionProblems(where, q.options, problems);
      (q.options || []).forEach((o, i) => { if (typeof o[1] !== 'string' || !o[1].trim()) problems.push(`${where} ${KEYS[i]}: missing rationale`); });
    });
  }
  const pq = (src.placement && src.placement.questions) || [];
  const pids = new Set();
  const perTier = { 1: 0, 2: 0, 3: 0 };
  pq.forEach((q) => {
    const where = `placement ${q.id}`;
    if (!/^P\d\d$/.test(q.id || '') || pids.has(q.id)) problems.push(`${where}: bad or duplicate id`);
    pids.add(q.id);
    if (![1, 2, 3].includes(q.tier)) problems.push(`${where}: tier`); else perTier[q.tier]++;
    for (const k of ['stem', 'explanation', 'ref']) if (typeof q[k] !== 'string' || !q[k].trim()) problems.push(`${where}: missing ${k}`);
    optionProblems(where, q.options, problems);
  });
  if (perTier[1] !== 4 || perTier[2] !== 4 || perTier[3] !== 4) problems.push('placement: needs 4 questions per tier');
  return problems;
}

function caseKey(s) {
  return {
    id: s.id,
    topic: s.topic,
    title: s.title,
    level: s.level,
    tier: s.tier,
    estimatedMinutes: s.minutes,
    caseType: 'integrated',
    playerRole: s.playerRole,
    patientProfile: { text: s.profile, table: s.table.map(([label, value]) => ({ label, value })) },
    learningObjectives: s.objectives,
    questions: s.questions.map((q, n) => ({
      id: `${s.id}-Q${n + 1}`,
      domain: q.domain,
      stem: q.stem,
      newInfo: q.newInfo,
      explanation: q.explanation,
      references: q.refs.map((r) => s.refs[r]),
      options: q.options.map((o, i) => ({ key: KEYS[i], text: o[0], correct: o[2] === '*', critical: o[2] === '!', rationale: o[1] })),
    })),
    flashcards: s.flashcards.map(([q, a]) => ({ q, a })),
    reviewStatus: 'pending',
  };
}

function indexEntry(s) {
  return {
    id: s.id,
    title: s.topic,
    level: s.level,
    tier: s.tier,
    minutes: s.minutes,
    questionCount: s.questions.length,
    order: s.order,
    refs: s.refs,
    summary: s.summary,
    caseType: 'integrated',
    skillTags: s.skillTags,
    icon: s.icon,
    reviewStatus: 'pending',
    source: 'local',
  };
}

function placementPack(p) {
  return {
    v: 1,
    rule: p.rule,
    questions: p.questions.map((q) => ({
      id: q.id,
      tier: q.tier,
      set: q.set || '',
      stem: q.stem,
      options: q.options.map((o, i) => ({ key: KEYS[i], text: o[0], correct: o[1] === '*' })),
      explanation: q.explanation,
      ref: q.ref,
    })),
  };
}

function build(src = load()) {
  const sets = [...src.sets].sort((a, b) => a.order - b.order);
  const files = {};
  files['index.json'] = { v: 1, sets: sets.map(indexEntry) };
  for (const s of sets) files[`sets/${s.id}.json`] = caseKey(s);
  files['placement.json'] = placementPack(src.placement);
  return files;
}

const text = (obj) => JSON.stringify(obj, null, 1) + '\n';

function main() {
  const check = process.argv.includes('--check');
  const src = load();
  const problems = validate(src);
  const tally = { A: 0, B: 0, C: 0, D: 0 };
  for (const s of src.sets) for (const q of s.questions) { const i = q.options.findIndex((o) => o[2] === '*'); if (i >= 0) tally[KEYS[i]]++; }
  console.log(`sets: ${src.sets.length}, questions: ${src.sets.reduce((n, s) => n + s.questions.length, 0)}, placement: ${src.placement.questions.length}, correct-key spread: ${JSON.stringify(tally)}`);
  if (problems.length) { console.error(problems.map((p) => '  - ' + p).join('\n')); console.error(`${problems.length} problem(s)`); process.exit(1); }
  const files = build(src);
  let stale = 0;
  for (const [name, obj] of Object.entries(files)) {
    const file = path.join(OUT, name);
    const body = text(obj);
    if (check) {
      const now = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
      if (now !== body) { stale++; console.error(`stale: ${name}`); }
    } else {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, body);
    }
  }
  if (!check) {
    const keep = new Set(Object.keys(files).filter((n) => n.startsWith('sets/')).map((n) => n.slice(5)));
    for (const f of fs.readdirSync(path.join(OUT, 'sets'))) if (!keep.has(f)) { fs.unlinkSync(path.join(OUT, 'sets', f)); console.log(`removed old ${f}`); }
  }
  if (stale) process.exit(1);
  console.log(check ? 'content pack is current' : `wrote ${Object.keys(files).length} files to ${path.relative(ROOT, OUT)}`);
}

module.exports = { load, validate, build, text, KEYS, BANNED, ICONS, LEVELS };
if (require.main === module) main();
