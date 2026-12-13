/* Formative practice for GitHub Pages. A topic card never loads a patient or an answer. */
(() => {
  'use strict';

  const base = new URL('./practice/', document.currentScript.src);
  const active = new Map();
  const decks = new Map();
  let topicList;
  let progressMap;
  const safeId = value => typeof value === 'string' && /^[a-zA-Z0-9_-]{1,90}$/.test(value);
  const fail = () => { throw new Error('ข้อมูลชุดฝึกไม่สมบูรณ์ กรุณาลองอีกครั้ง'); };

  async function read(path) {
    const url = new URL(path, base);
    url.searchParams.set('v', 'disease-en-1');
    const response = await fetch(url, {credentials: 'same-origin'});
    if (!response.ok) throw new Error('โหลดข้อมูลชุดฝึกไม่ได้');
    return response.json();
  }

  async function topics() {
    if (!topicList) {
      const data = await read('topics.json');
      if (!Array.isArray(data.topics) || !data.topics.length) fail();
      for (const t of data.topics) {
        if (!safeId(t.id) || !t.title || !Number.isInteger(t.questionCount) || t.questionCount < 1) fail();
      }
      topicList = data.topics;
    }
    return topicList;
  }

  async function deck(topic) {
    if (!decks.has(topic.id)) {
      const data = await read('decks/' + topic.id + '.json');
      const ids = data.questionIds;
      if (data.topicId !== topic.id || !Array.isArray(ids) || ids.length !== topic.questionCount ||
          !ids.every(safeId) || new Set(ids).size !== ids.length) fail();
      decks.set(topic.id, ids);
    }
    return decks.get(topic.id);
  }

  function shuffled(values) {
    const result = [...values];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  const recent = new Map();
  function shown(topicId) {
    if (!recent.has(topicId)) {
      let ids;
      try { ids = JSON.parse(sessionStorage.getItem('mcs.topic-order.v1.' + topicId)); } catch {}
      recent.set(topicId, Array.isArray(ids) ? ids.filter(safeId) : []);
    }
    return recent.get(topicId);
  }
  function markShown(topicId, id, pool) {
    let order = shown(topicId).filter(key => pool.includes(key));
    if (order.length >= pool.length) order = [];
    if (!order.includes(id)) order.push(id);
    recent.set(topicId, order);
    try { sessionStorage.setItem('mcs.topic-order.v1.' + topicId, JSON.stringify(order)); } catch {}
  }

  async function choose(topic, length) {
    const pool = await deck(topic);
    const visited = new Set(shown(topic.id));
    const ordered = [...shuffled(pool.filter(id => !visited.has(id))), ...shuffled(pool.filter(id => visited.has(id)))];
    return ordered.slice(0, length).map(id => ({id, topic}));
  }

  async function present(run, index) {
    const step = run.steps[index];
    if (!step.question) {
      const data = await window.MCSSpark.question(step.id);
      if (data.id !== step.id || !data.title || !data.prompt ||
          !Array.isArray(data.options) || data.options.length < 2 ||
          !data.options.every(value => typeof value === 'string')) fail();
      const question = {id:step.id, title:data.title, prompt:data.prompt, options:data.options,
        refs:run.mode === 'training' ? data.refs || [] : []};
      if (step.topic.sample) {
        const {story, quote, task} = data;
        if (![story, quote, task].every(value => typeof value === 'string' && value.trim())) fail();
        Object.assign(question, {story, quote, task});
      }
      step.question = question;
      markShown(step.topic.id, step.id, decks.get(step.topic.id));
    }
    return {attemptToken:run.token, total:run.steps.length, index, topic:step.topic, question:step.question};
  }

  async function start({mode, topicId, length = 1}) {
    const all = await topics();
    let steps;
    if (mode === 'training') {
      const topic = all.find(t => t.id === topicId);
      if (!topic || !Number.isInteger(length) || length < 1 || length > topic.questionCount) fail();
      steps = await choose(topic, length);
    } else if (mode === 'competition') {
      const selected = shuffled(all.filter(topic => !topic.sample && !topic.skillDrill)).slice(0,3);
      steps = (await Promise.all(selected.map(topic => choose(topic,1)))).flat();
    } else fail();
    const run = {token:crypto.randomUUID(), mode, steps, index:0, sealed:false};
    const first = await present(run,0);
    active.set(run.token,run);
    return first;
  }

  function validateChoice(step, choice) {
    if (!step?.question || !Number.isInteger(choice) || choice < 0 || choice >= step.question.options.length) fail();
  }

  async function answer({attemptToken, index, choice}) {
    const run = active.get(attemptToken);
    if (!run || run.sealed || run.index !== index || run.loading) fail();
    const step = run.steps[index];
    validateChoice(step,choice);
    if (index + 1 === run.steps.length) {
      step.choice = choice;
      run.index++;
      return {complete:true, total:run.steps.length};
    }
    run.loading = true;
    try {
      const next = await present(run,index+1);
      step.choice = choice;
      run.index++;
      return next;
    } finally { run.loading = false; }
  }

  function revise({attemptToken, index, choice}) {
    const run = active.get(attemptToken);
    if (!run || run.mode !== 'training' || run.sealed || run.loading || !Number.isInteger(index) ||
        index < 0 || index >= run.index) fail();
    validateChoice(run.steps[index],choice);
    run.steps[index].choice = choice;
  }

  async function grade(step) {
    const r = await window.MCSSpark.review(step.id);
    if (r.id !== step.id || !safeId(r.exerciseId) || !Number.isInteger(r.correct) ||
        r.correct < 0 || r.correct >= step.question.options.length ||
        !Array.isArray(r.feedback) || r.feedback.length !== step.question.options.length) fail();
    return {question:step.question, topic:step.topic, choice:step.choice, correct:r.correct,
      feedback:r.feedback, refs:r.refs || [], exerciseId:r.exerciseId, sourceId:r.sourceId, pages:r.pages};
  }

  async function submit({attemptToken}) {
    const run = active.get(attemptToken);
    if (!run || run.index !== run.steps.length) fail();
    if (run.result) return run.result;
    run.sealed = true;
    if (!run.submitting) {
      run.submitting = window.MCSSpark.save(run.steps).then(() => Promise.all(run.steps.map(grade))).then(items => {
        const score = items.filter(item => item.choice === item.correct).length;
        run.result = {total:items.length, score, items};
        return run.result;
      }).catch(error => {run.submitting=null; throw error;});
    }
    return run.submitting;
  }

  async function progress(completedIds) {
    if (!progressMap) {
      const data = await read('progress.json');
      if (!data.byExerciseId || typeof data.byExerciseId !== 'object') fail();
      progressMap = new Map(Object.entries(data.byExerciseId));
    }
    const counts = {};
    for (const id of new Set(completedIds || [])) {
      const topicId = progressMap.get(id);
      if (topicId) counts[topicId] = (counts[topicId] || 0) + 1;
    }
    return counts;
  }

  window.MCSTopicPractice = Object.freeze({topics, start, answer, revise, submit, progress,
    discard:attemptToken => active.delete(attemptToken)});
})();
