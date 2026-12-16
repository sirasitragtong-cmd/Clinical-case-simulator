'use strict';
// Local practice content pack, placement test and adaptive difficulty (clinical-practice/levels.js).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, readdirSync } = require('node:fs');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const CONTENT = path.join(ROOT, 'clinical-practice', 'content');
const tool = require('../tools/build-content.cjs');
const readJSON = (...p) => JSON.parse(readFileSync(path.join(CONTENT, ...p), 'utf8'));
const len = s => [...String(s)].length;
const plain = v => JSON.parse(JSON.stringify(v));

function optionRules(where, options) {
    assert.equal(options.length, 4, where + ': four options');
    assert.deepEqual(options.map(o => o.key), tool.KEYS, where + ': keys A-D');
    const right = options.filter(o => o.correct);
    assert.equal(right.length, 1, where + ': exactly one correct option');
    const longest = Math.max(...options.filter(o => !o.correct).map(o => len(o.text)));
    assert.ok(len(right[0].text) <= longest, where + ': correct option is not the longest');
    assert.equal(new Set(options.map(o => o.text.trim())).size, 4, where + ': options differ');
    for (const o of options) {
        assert.ok(o.text.trim(), where + ': option text');
        for (const word of tool.BANNED) assert.ok(!o.text.toLowerCase().includes(word), where + ': no absolute word "' + word + '"');
    }
}

test('generated content pack matches its sources', () => {
    const run = spawnSync(process.execPath, ['tools/build-content.cjs', '--check'], { cwd: ROOT, encoding: 'utf8' });
    assert.equal(run.status, 0, run.stdout + run.stderr);
    assert.deepEqual(tool.validate(), []);
});

test('every practice set follows the option rules and matches the index', () => {
    const index = readJSON('index.json');
    const files = readdirSync(path.join(CONTENT, 'sets')).filter(f => f.endsWith('.json')).sort();
    assert.deepEqual(index.sets.map(t => t.id + '.json').sort(), files);
    assert.equal(new Set(index.sets.map(t => t.order)).size, index.sets.length, 'unique order');
    for (const entry of index.sets) {
        assert.ok(entry.order > 24, entry.id + ' stays after the remote catalog');
        assert.ok([1, 2, 3].includes(entry.tier), entry.id + ' tier');
        assert.ok(tool.ICONS.includes(entry.icon), entry.id + ' icon');
        assert.equal(entry.caseType, 'integrated');
        const set = readJSON('sets', entry.id + '.json');
        assert.equal(set.id, entry.id);
        assert.equal(set.tier, entry.tier);
        assert.equal(set.questions.length, entry.questionCount);
        assert.ok(set.reviewStatus, entry.id + ' carries a review status');
        set.questions.forEach((q, i) => {
            optionRules(entry.id + ' Q' + (i + 1), q.options);
            assert.ok(q.stem.trim() && q.explanation.trim(), entry.id + ' Q' + (i + 1) + ' stem and explanation');
            assert.ok(Array.isArray(q.references) && q.references.length, entry.id + ' Q' + (i + 1) + ' references');
        });
    }
});

test('placement test has four questions per level and follows the option rules', () => {
    const pack = readJSON('placement.json');
    assert.equal(pack.v, 1);
    assert.equal(pack.questions.length, 12);
    for (const tier of [1, 2, 3]) assert.equal(pack.questions.filter(q => q.tier === tier).length, 4, 'tier ' + tier);
    pack.questions.forEach(q => {
        optionRules('placement ' + q.id, q.options);
        assert.ok(q.explanation && q.ref, 'placement ' + q.id + ' explanation and source');
    });
});

function loadLevels({ remote = [] } = {}) {
    const store = () => {
        const m = new Map();
        return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), map: m };
    };
    const events = [];
    const sandbox = {
        localStorage: store(),
        sessionStorage: store(),
        setTimeout, clearTimeout, console,
        CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init && init.detail; } },
        addEventListener() {},
        dispatchEvent(e) { events.push(e); return true; },
        async fetch(url) {
            const rel = String(url).replace(/^\.\/content\//, '').replace(/\?.*$/, '');
            assert.match(rel, /^(index|placement|sets\/[-A-Za-z0-9_]+)\.json$/);
            try {
                const body = readFileSync(path.join(CONTENT, rel), 'utf8');
                return { ok: true, status: 200, json: async () => JSON.parse(body) };
            } catch { return { ok: false, status: 404, json: async () => null }; }
        },
        MCSSpark: {
            catalog: async () => remote,
            openCase: async () => { throw Error('remote case not expected'); },
            history: async () => ({ items: [], xp: 0, level: 1, next: 100, streak: 0, awards: [] })
        }
    };
    sandbox.window = sandbox;
    vm.createContext(sandbox);
    vm.runInContext(readFileSync(path.join(ROOT, 'clinical-practice', 'levels.js'), 'utf8'), sandbox);
    return { win: sandbox, levels: sandbox.MCSLevels, spark: sandbox.MCSSpark, events };
}

const q = (tier, right) => ({ tier, options: [{ key: 'A', correct: right === 'A' }, { key: 'B', correct: right === 'B' }] });
function placementAnswers(b, i, a) {
    const questions = [], answers = [];
    for (const [tier, n] of [[1, b], [2, i], [3, a]]) for (let k = 0; k < 4; k++) { questions.push(q(tier, 'A')); answers.push(k < n ? 'A' : 'B'); }
    return { questions, answers };
}

test('placement score maps correct answers per tier to a level', () => {
    const { levels } = loadLevels();
    const level = (b, i, a) => { const { questions, answers } = placementAnswers(b, i, a); return levels.score(questions, answers).level; };
    assert.equal(level(0, 0, 0), 1);
    assert.equal(level(4, 1, 4), 1, 'advanced answers alone do not skip the middle');
    assert.equal(level(3, 2, 0), 2);
    assert.equal(level(0, 3, 0), 2);
    assert.equal(level(4, 3, 2), 2);
    assert.equal(level(0, 3, 3), 3);
    assert.equal(level(4, 4, 4), 3);
    assert.deepEqual(plain(levels.score(...Object.values(placementAnswers(2, 3, 1)))), { b: 2, i: 3, a: 1, level: 2 });
});

test('tierOf reads explicit tiers and level labels', () => {
    const { levels } = loadLevels();
    assert.equal(levels.tierOf({ tier: 1, level: 'Advanced' }), 1);
    assert.equal(levels.tierOf({ level: 'Intermediate–Advanced' }), 3);
    assert.equal(levels.tierOf({ level: 'Basic' }), 1);
    assert.equal(levels.tierOf({ level: 'Intermediate' }), 2);
    assert.equal(levels.tierOf({}), 2);
});

test('set, get and clear keep one level per learner and announce changes', () => {
    const { levels, events, win } = loadLevels();
    assert.equal(levels.get(), null);
    const placed = levels.set(2, 'placement', { b: 4, i: 3, a: 1 });
    assert.equal(placed.level, 2);
    assert.equal(placed.source, 'placement');
    assert.ok(placed.placedAt > 0);
    assert.equal(levels.get().level, 2);
    assert.ok(win.localStorage.map.has('mcs-level:guest'));
    const manual = levels.set(3);
    assert.equal(manual.source, 'manual');
    assert.deepEqual(plain(manual.placement), { b: 4, i: 3, a: 1 }, 'placement result is kept when choosing manually');
    assert.throws(() => levels.set(4));
    levels.clear();
    assert.equal(levels.get(), null);
    assert.deepEqual(events.map(e => e.detail.level), [2, 3, null]);
});

test('recommend starts at the learner level, then nearest levels', () => {
    const { levels } = loadLevels();
    const list = [
        { id: 'b1', tier: 1, caseType: 'integrated' }, { id: 'm1', tier: 2, caseType: 'integrated' },
        { id: 'a1', tier: 3, caseType: 'integrated' }, { id: 'f1', tier: 2, caseType: 'focused' }
    ];
    const ids = (done) => plain(levels.recommend(list, new Set(done)).map(t => t.id));
    assert.deepEqual(ids([]), ['b1'], 'no level yet means basic first');
    levels.set(2);
    assert.deepEqual(ids([]), ['m1']);
    assert.deepEqual(ids(['m1']), ['a1'], 'one step harder next');
    assert.deepEqual(ids(['m1', 'a1']), ['b1']);
    assert.deepEqual(ids(['m1', 'a1', 'b1']), []);
});

async function finishSet(spark, id, mode) {
    const session = await spark.openCase(id);
    const key = readJSON('sets', id + '.json');
    const answers = key.questions.map(item => {
        const right = item.options.find(o => o.correct).key;
        return mode === 'right' ? right : item.options.find(o => !o.correct).key;
    });
    return session.finish(answers);
}

test('local sets hide answers until finish and record a first attempt once', async () => {
    const { spark } = loadLevels();
    const list = await spark.catalog();
    const id = list.find(t => t.source === 'local').id;
    const session = await spark.openCase(id);
    const shown = JSON.stringify(session.data);
    assert.ok(!/"correct"|"rationale"|"explanation"|"critical"|"flashcards"/.test(shown), 'player data has no answer key');
    const first = await finishSet(spark, id, 'right');
    assert.equal(first.first, true);
    assert.ok(first.key.questions[0].options.some(o => o.correct), 'key arrives after finish');
    const again = await finishSet(spark, id, 'wrong');
    assert.equal(again.first, false, 'a retry is not a first attempt');
    const history = await spark.history(list);
    assert.equal(history.items.length, 1);
    assert.ok(history.items[0].earned.every(Boolean), 'history keeps the first attempt');
});

test('two strong first attempts move the level up, two weak ones move it down', async () => {
    const { spark, levels } = loadLevels();
    const list = await spark.catalog();
    const byTier = tier => list.filter(t => t.tier === tier).map(t => t.id);
    levels.set(1, 'placement', { b: 2, i: 1, a: 0 });
    const [b1, b2, b3] = byTier(1);
    const one = (await finishSet(spark, b1, 'right')).levelChange;
    assert.deepEqual(plain({ ...one, pct: undefined }), { from: 1, to: 1, changed: false, pending: true });
    const two = (await finishSet(spark, b2, 'right')).levelChange;
    assert.equal(two.changed, true);
    assert.equal(two.to, 2);
    assert.equal(levels.get().source, 'adaptive');
    assert.equal(levels.get().level, 2);
    const [m1, m2] = byTier(2);
    const down1 = (await finishSet(spark, m1, 'wrong')).levelChange;
    assert.equal(down1.changed, false);
    const down2 = (await finishSet(spark, m2, 'wrong')).levelChange;
    assert.equal(down2.to, 1);
    assert.equal(levels.get().level, 1);
    const easy = (await finishSet(spark, b3, 'wrong')).levelChange;
    assert.equal(easy.to, 1, 'level 1 is the floor');
});

test('remote catalog keeps priority and local sets join after it', async () => {
    const remote = [{ id: 'AWS-001', order: 0, level: 'Intermediate–Advanced', caseType: 'integrated' }];
    const { spark } = loadLevels({ remote });
    const list = await spark.catalog();
    assert.equal(list[0].id, 'AWS-001');
    assert.equal(list[0].source, 'remote');
    assert.equal(list[0].tier, 3);
    assert.equal(list.filter(t => t.source === 'local').length, readJSON('index.json').sets.length);
});

const PACKS = ['locale-player.js', 'locale-training.js', 'locale-competition.js', 'locale-account.js', 'admin/admin-i18n.js'];
test('locale packs have unique keys and matching placeholders', () => {
    const vars = s => Array.from(s.matchAll(/\{([A-Za-z_][A-Za-z_0-9]*)\}/g), m => m[1]).sort().join('/');
    for (const file of PACKS) {
        const source = readFileSync(path.join(ROOT, 'clinical-practice', file), 'utf8');
        const keys = Array.from(source.matchAll(/^\s*([A-Za-z_$][\w$]*)\s*:\s*\[/gm), m => m[1]);
        const dupes = keys.filter((k, i) => keys.indexOf(k) !== i);
        assert.deepEqual(dupes, [], file + ' duplicate keys');
        const packs = [];
        const sandbox = { McsLocale: { add: (ns, pack) => packs.push([ns, pack]) } };
        sandbox.window = sandbox;
        vm.runInNewContext(source, sandbox);
        assert.equal(packs.length, 1, file + ' adds one pack');
        for (const [k, pair] of Object.entries(packs[0][1])) {
            assert.ok(Array.isArray(pair) && pair.length === 2 && pair.every(s => typeof s === 'string' && s.trim()), file + ' ' + k);
            assert.equal(vars(pair[0]), vars(pair[1]), file + ' ' + k + ' placeholders');
            assert.ok(!/[฀-๿]/.test(pair[1]), file + ' ' + k + ' English side has no Thai');
        }
    }
});

test('practice pages no longer call the content a sample or prototype', () => {
    const files = ['index.html', 'competition.js', 'firebase-account.js', 'locale-player.js', 'locale-training.js', 'locale-competition.js', 'locale-account.js'];
    for (const file of files) {
        const source = readFileSync(path.join(ROOT, 'clinical-practice', file), 'utf8');
        for (const word of ['โจทย์ตัวอย่าง', 'เคสสมมติ', 'ต้นแบบ · ยังไม่เปิด', 'Sample question', 'Fictional case']) {
            assert.ok(!source.includes(word), file + ' still says ' + word);
        }
    }
});
