import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

const script = new URL('../portable-demo/topic-practice.js', import.meta.url);
const files = new URL('./practice/', script);
const origin = 'https://mcs.test/clinical-practice/';
const practice = origin + 'practice/';
const code = await readFile(script, 'utf8');

function environment(storage = new Map()) {
  const calls = [];
  let failPath, serial = 0;
  const math = Object.create(Math);
  math.random = () => 0.25;
  const window = {};
  vm.runInNewContext(code, {
    window, URL, Math: math,
    document: {currentScript: {src: origin + 'topic-practice.js'}},
    crypto: {randomUUID: () => 'test-run-' + ++serial},
    sessionStorage: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value)
    },
    async fetch(url, init) {
      assert.ok(url.href.startsWith(practice), 'Unexpected resource: ' + url.href);
      assert.equal(init.credentials, 'same-origin');
      const path = url.href.slice(practice.length);
      assert.match(path, /^(topics|progress|(?:decks|questions|reviews)\/[\w-]+)\.json$/);
      calls.push(path);
      if (failPath === path) {
        failPath = undefined;
        return {ok: false};
      }
      const payload = JSON.parse(await readFile(new URL(path, files), 'utf8'));
      if (!path.startsWith('reviews/')) {
        forbidFields(payload, path.startsWith('questions/') ? hidden :
          new Set([...hidden, 'prompt', 'options', 'questions']));
      }
      return {ok: true, json: () => payload};
    }
  }, {filename: script.pathname});
  return {api: window.MCSTopicPractice, calls, failOnce(path) { failPath = path; }};
}

function forbidFields(value, fields) {
  if (!value || typeof value !== 'object') return;
  for (const [key, child] of Object.entries(value)) {
    assert.ok(!fields.has(key), 'Unreleased field: ' + key);
    forbidFields(child, fields);
  }
}
const hidden = new Set(['correct','feedback','rationale','answer','answers','answerKey','alternatives','variants','demonstrations']);
const currentCalls = (calls, directory) => calls.filter(path => path.startsWith(directory + '/'));
const choose = (run, choice = 0) => ({attemptToken: run.attemptToken, index: run.index, choice});
const pathOf = (directory, id) => directory + '/' + id + '.json';

test('opening topics and loading signed-in completion counts request metadata only', async () => {
  const {api, calls} = environment();
  const topics = await api.topics();
  assert.ok(topics.length >= 3);
  assert.equal(new Set(topics.map(t => t.id)).size, topics.length);
  forbidFields(topics, new Set([...hidden, 'prompt', 'options', 'questions', 'questionIds']));
  await api.topics();
  assert.deepEqual(calls, ['topics.json']);
  const {byExerciseId} = JSON.parse(await readFile(new URL('progress.json', files), 'utf8'));
  const [exercise, topic] = Object.entries(byExerciseId)[0];
  const counts = await api.progress([exercise, exercise, 'not-a-real-family']);
  assert.deepEqual({...counts}, {[topic]: 1});
  await api.progress([]);
  assert.deepEqual(calls, ['topics.json', 'progress.json']);
});

test('training loads only the displayed question; review files are first read on final submit', async () => {
  const {api, calls} = environment();
  const topic = (await api.topics()).find(t => t.questionCount >= 2);
  assert.ok(topic);
  const start = await api.start({mode:'training', topicId:topic.id, length:2});
  assert.deepEqual(calls, ['topics.json', pathOf('decks',topic.id), pathOf('questions',start.question.id)]);
  assert.equal(start.index, 0); assert.equal(start.topic.id, topic.id);
  assert.ok(start.question.options.length >= 2 && start.question.options.every(s => typeof s === 'string'));
  forbidFields(start.question, hidden);
  await assert.rejects(api.submit({attemptToken:start.attemptToken}));
  await assert.rejects(api.answer({...choose(start), choice:start.question.options.length}));
  await assert.rejects(api.answer({...choose(start), index:1}));
  const next = await api.answer(choose(start));
  assert.equal(next.index, 1); assert.equal(next.topic.id, topic.id);
  assert.notEqual(next.question.id, start.question.id);
  forbidFields(next.question, hidden);
  assert.deepEqual(currentCalls(calls,'questions'), [start,next].map(s => pathOf('questions',s.question.id)));
  await assert.rejects(api.answer(choose(start)));
  api.revise(choose(start, 1));
  assert.equal((await api.answer(choose(next))).complete, true);
  assert.equal(currentCalls(calls,'reviews').length, 0);
  const [first, second] = await Promise.all([api.submit(start), api.submit(start)]);
  assert.equal(first, second);
  assert.deepEqual(currentCalls(calls,'reviews'), [start,next].map(s => pathOf('reviews',s.question.id)));
  assert.deepEqual(Array.from(first.items, i => i.choice), [1,0]);
  assert.equal(first.score, first.items.filter(i => i.correct === i.choice).length);
  assert.ok(first.items.every(i => i.feedback.length === i.question.options.length));
  assert.throws(() => api.revise(choose(start, 0)));
  assert.equal(await api.submit(start), first);
  assert.equal(currentCalls(calls,'reviews').length, 2);
});

test('shown questions survive a same-tab reload and do not repeat before a topic is exhausted', async () => {
  const storage = new Map();
  let env = environment(storage);
  const topic = (await env.api.topics()).find(t => t.questionCount >= 2);
  const shown = new Set();
  for (let i = 0; i < topic.questionCount; i++) {
    if (i === 1) env = environment(storage);
    const item = await env.api.start({mode:'training', topicId:topic.id});
    assert.equal(item.topic.id, topic.id);
    assert.ok(!shown.has(item.question.id), 'Repeated before exhaustion: ' + item.question.id);
    shown.add(item.question.id);
    env.api.discard(item.attemptToken);
    await assert.rejects(env.api.answer(choose(item)));
  }
  const nextCycle = await env.api.start({mode:'training', topicId:topic.id});
  assert.ok(shown.has(nextCycle.question.id));
  assert.equal(currentCalls(env.calls, 'reviews').length, 0);
});

test('a failed next-question fetch can be retried, and a failed review cannot unlock revisions', async () => {
  const {api, calls, failOnce} = environment();
  const topic = (await api.topics()).find(t => t.questionCount === 2);
  assert.ok(topic, 'The fixture needs one two-question topic');
  const start = await api.start({mode:'training', topicId:topic.id, length:2});
  const {questionIds} = JSON.parse(await readFile(new URL(pathOf('decks',topic.id), files), 'utf8'));
  const nextId = questionIds.find(id => id !== start.question.id);
  const nextPath = pathOf('questions', nextId);
  failOnce(nextPath);
  await assert.rejects(api.answer(choose(start)));
  await assert.rejects(api.submit(start));
  assert.equal(currentCalls(calls,'reviews').length, 0);
  const next = await api.answer(choose(start)); assert.equal(next.question.id, nextId);
  assert.equal(calls.filter(path => path === nextPath).length, 2);
  await api.answer(choose(next));
  const review = pathOf('reviews', start.question.id);
  failOnce(review);
  await assert.rejects(api.submit(start));
  assert.throws(() => api.revise(choose(start, 1)));
  const result = await api.submit(start);
  assert.equal(result.total, 2); assert.equal(result.items[0].choice, 0);
  assert.equal(calls.filter(path => path === review).length, 2);
});

test('competition shows one question at a time from distinct topics and locks each accepted answer', async () => {
  const {api, calls} = environment();
  let item = await api.start({mode:'competition'});
  const token = item.attemptToken, topics = new Set();
  assert.equal(item.total, 3);
  for (let i = 0; i < 3; i++) {
    assert.equal(item.index, i); topics.add(item.topic.id);
    assert.equal(currentCalls(calls,'questions').length, i+1);
    assert.equal(currentCalls(calls,'reviews').length, 0);
    assert.deepEqual(Array.from(item.question.refs), []);
    forbidFields(item.question, hidden);
    assert.throws(() => api.revise(choose(item, 1)));
    await assert.rejects(api.submit({attemptToken:token}));
    const locked = choose(item);
    item = await api.answer(locked);
    await assert.rejects(api.answer(locked));
    assert.throws(() => api.revise({...locked, choice:1}));
  }
  assert.equal(item.complete, true); assert.equal(topics.size, 3);
  assert.equal(currentCalls(calls,'reviews').length, 0);
  assert.equal((await api.submit({attemptToken:token})).total, 3);
  assert.equal(currentCalls(calls,'reviews').length, 3);
});

