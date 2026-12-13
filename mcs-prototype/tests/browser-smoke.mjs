// Build first (npm run build). For this optional visual check install
// playwright-core, or set
// PLAYWRIGHT_MODULE to its installed index.mjs and PLAYWRIGHT_BROWSERS_PATH.
import { readFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { randomBytes, pbkdf2Sync } from 'node:crypto';
import assert from 'node:assert/strict';
import worker from '../dist/server/index.js';
import { initializedD1 } from './d1-fixture.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE
  ? pathToFileURL(resolve(process.env.PLAYWRIGHT_MODULE)).href : 'playwright-core');
const DB = initializedD1();
const adminPassword = randomBytes(24).toString('base64url');
const salt = randomBytes(16);
const hash = pbkdf2Sync(adminPassword, salt, 100000, 32, 'sha256');
const env = { DB, ADMIN_LOGIN: 'browser-check-owner', ADMIN_PASSWORD_HASH: ['pbkdf2',100000,salt.toString('base64url'),hash.toString('base64url')].join('$') };
// Bridge Playwright requests to the built Worker (including its own assets).
// No external network or website hosting is needed by this UI test.
const address = 'https://mcs.test';
async function handleRoute(route) {
    const input = route.request();
    const url = new URL(input.url());
    if (url.origin !== address) return route.abort();
    const req = new Request(url, {
      method: input.method(), headers: await input.allHeaders(),
      body: input.postDataBuffer() || undefined
    });
    const res = await worker.fetch(req, env, { waitUntil() {} });
    return route.fulfill({ status: res.status, headers: Object.fromEntries(res.headers), body: Buffer.from(await res.arrayBuffer()) });
}
let browser;
try {
  browser = await chromium.launch({
    headless: true, ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {})
  });
  for (const width of [320, 768, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 880 }, locale: 'th-TH', reducedMotion: 'reduce' });
    await page.route('**/*', handleRoute);
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    try {
      for (const route of ['home', 'training', 'competition', 'admin']) {
        await page.goto(address + '/#' + route);
        await page.waitForFunction(() => document.getElementById('shell')?.innerText.trim().length > 40);
        await page.evaluate(async () => {
          await document.fonts.ready;
          await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
        });
        const data = await page.evaluate(() => ({
          lang: document.documentElement.lang,
          overflow: document.documentElement.scrollWidth - innerWidth,
          heading: document.querySelector('h1,h2')?.innerText,
          buttons: [...document.querySelectorAll('button,a[href],input')].filter(el => el.getBoundingClientRect().width > 0).length
        }));
        assert.equal(data.lang, 'th-TH');
        assert.ok(data.heading && data.buttons, 'usable screen at ' + route);
        assert.ok(data.overflow <= 1, 'horizontal overflow on ' + route + ' at ' + width + ': ' + data.overflow);
        console.log(width + 'px ' + route + ' | ' + data.heading + ' | overflow=' + data.overflow);
        if (process.env.MCS_QA_OUTPUT) {
          await mkdir(process.env.MCS_QA_OUTPUT, { recursive: true });
          await page.screenshot({ path: resolve(process.env.MCS_QA_OUTPUT, width + '-' + route + '.png') });
        }
      }
      await page.keyboard.press('Tab');
      assert.ok(await page.evaluate(() => !!document.activeElement && document.activeElement !== document.body), 'keyboard navigation');
      if (width === 320 || width === 1440) {
        await page.goto(address + '/#home');
        await page.locator('[data-act="orientation"]').first().click();
        await page.waitForURL('**/#attempt/**');
        await page.waitForSelector('#question-prompt');
        let decisions = 0;
        while (await page.locator('#question-prompt').count()) {
          const q = await page.locator('#question-prompt').innerText();
          await page.locator('label.option').first().click();
          await page.locator('#answer-form button[type=submit]').click();
          const choice = await page.waitForFunction(previous =>
            document.querySelector('#confirm-dialog[open]') ? 'confirm' :
              document.querySelector('#question-prompt')?.innerText !== previous ? 'next' : false, q);
          if (await choice.jsonValue() === 'confirm') await page.locator('#confirm-yes,#dialog-yes').first().click();
          await page.waitForFunction(previous => document.querySelector('#question-prompt')?.innerText !== previous, q);
          assert.ok(++decisions <= 8);
        }
        await page.locator('#submit-attempt').click();
        await page.locator('#confirm-dialog[open] #dialog-yes').click();
        await page.waitForSelector('.result-score');
        assert.ok(decisions >= 2);
        if (process.env.MCS_QA_OUTPUT) await page.screenshot({ path: resolve(process.env.MCS_QA_OUTPUT, width + '-orientation-result.png') });
        console.log(width + 'px guest orientation completed in ' + decisions + ' actions');
      }
      if (width === 1440) {
        await page.goto(address + '/#admin');
        await page.locator('#auth-form input[name=login]').fill(env.ADMIN_LOGIN);
        await page.locator('#auth-form input[name=password]').fill(adminPassword);
        await page.locator('#auth-form button[type=submit],#auth-form button:not([type])').first().click();
        await page.waitForFunction(() => !document.querySelector('#auth-form') && document.querySelector('#main')?.innerText.length > 80);
        const me = await page.evaluate(async () => (await (await fetch('/api/me')).json()).user);
        assert.equal(me.role, 'super');
        console.log('Admin sign-in and staff workspace rendered');
      }
      assert.deepEqual(errors, []);
    } finally {
      await page.close();
    }
  }
  const site = 'https://mcs-public.test/project/clinical-practice/';
  const catalog = new URL('../portable-demo/practice/', import.meta.url);
  const readPack = async name => JSON.parse(await readFile(new URL(name, catalog), 'utf8'));
  const {topics} = await readPack('topics.json');
  const topic = topics.find(entry => entry.questionCount >= 2);
  assert.ok(topic && topics.length >= 3, 'expected a two-question training topic and three competition topics');
  const {questionIds: trainingIds} = await readPack('decks/' + topic.id + '.json');
  const types = {html:'text/html; charset=utf-8', css:'text/css', js:'text/javascript',
    json:'application/json', svg:'image/svg+xml', png:'image/png', webp:'image/webp'};
  for (const width of [320, 1440]) {
    const page = await browser.newPage({viewport:{width,height:880}, locale:'th-TH', reducedMotion:'reduce'});
    const errors = [], requests = [];
    page.on('pageerror', err => errors.push(err.message));
    await page.route('**/*', async route => {
      const url = new URL(route.request().url());
      if (!url.href.startsWith(site)) return route.abort();
      const name = url.pathname.slice(new URL(site).pathname.length) || 'index.html';
      requests.push(name);
      const source = name.startsWith('workspace/') ? '../public/' + name.slice(10) : '../portable-demo/' + name;
      assert.ok(!name.includes('..') && types[name.split('.').at(-1)], 'unexpected local asset ' + name);
      return route.fulfill({contentType:types[name.split('.').at(-1)], body:await readFile(new URL(source, import.meta.url))});
    });
    const practiceRequests = (paths, kind) => paths.filter(path => path.startsWith('practice/'+kind+'/'));
    const submit = page.locator('[data-do=submit-round]');
    const completed = () => page.evaluate(() => window.finishedCases);
    try {
      await page.addInitScript(() => {
        window.finishedCases = [];
        window.addEventListener('mcs:reading-complete', event => window.finishedCases.push(event.detail));
      });
      await page.goto(site+'#home');
      await page.locator('.hero-cta[href="#training"]').waitFor();
      assert.ok(await page.locator('.hero-art').evaluate(image => image.complete && image.naturalWidth > 0));
      assert.ok(await page.locator(width===320?'.bottom-nav':'.rail').isVisible());
      for (const mode of ['training','competition']) {
        const training = mode === 'training', total = training ? 2 : 3;
        const from = requests.length;
        const beforeCount = (await completed()).length;
        await page.locator('.mode-card[data-do='+mode+']').click();
        if (training) {
          const card = page.locator('[data-topic="'+topic.id+'"]');
          await card.waitFor();
          assert.equal(await page.locator('[data-topic]').count(), topics.length);
          await page.locator('#topic-search').fill(topic.title);
          await card.click();
          await page.locator('#set-length').selectOption(String(total));
        }
        await page.locator('[data-do=start]').waitFor();
        assert.equal(practiceRequests(requests.slice(from),'questions').length,0);
        assert.equal(practiceRequests(requests.slice(from),'reviews').length,0);
        assert.equal(await page.locator('[data-use-case]').count(),0);
        await page.locator('[data-do=start]').click();
        const played = [];
        for (let i=0; i<total; i++) {
          const stage = page.locator('[data-use-case]');
          await stage.waitFor();
          const questions = practiceRequests(requests.slice(from),'questions');
          assert.equal(questions.length,i+1,'only the currently displayed question is fetched');
          const filename = questions.at(-1).slice('practice/questions/'.length);
          const question = await readPack('questions/'+filename);
          const review = await readPack('reviews/'+filename); // test-side oracle, never a browser request
          assert.equal(played.some(item => item.question.id===question.id),false);
          if (training) assert.ok(trainingIds.includes(question.id),'next case belongs to selected topic');
          else assert.equal(played.some(item => item.review.topicId===review.topicId),false);
          assert.equal(await stage.locator('h1').innerText(),training ? question.title : 'เคสที่ '+(i+1));
          assert.equal(await stage.locator('.patient-story').innerText(),question.prompt);
          const choices = stage.locator('label.choice');
          assert.deepEqual(await choices.locator('span').allTextContents(),question.options);
          const commit = stage.locator('[data-do=commit]');
          assert.ok(await commit.isDisabled());
          if (!training) assert.equal(await stage.locator('details.rule,a[href^="https://"]').count(),0);
          assert.equal(await page.locator('.clinical-feedback,[data-round-score]').count(),0);
          assert.equal(practiceRequests(requests.slice(from),'reviews').length,0);
          const choice = training || i===1 ? (review.correct+1)%question.options.length : review.correct;
          await choices.nth(choice).click();
          await commit.click();
          if (i===0) {
            await page.locator('dialog[open] #no').click();
            assert.ok(await choices.nth(choice).locator('input').isChecked());
            assert.equal(practiceRequests(requests.slice(from),'questions').length,1);
            await commit.click();
          }
          await page.locator('dialog[open] #yes').click();
          if (i+1<total) {
            await page.waitForFunction(previous => {
              const story = document.querySelector('[data-use-case] .patient-story');
              return story && story.innerText!==previous;
            },question.prompt);
          } else await submit.waitFor();
          played.push({question,review,choice});
        }
        assert.equal((await completed()).length,beforeCount,'answer confirmation is not submission');
        const revisions = page.locator('#main input[name=revision]');
        if (training) {
          assert.equal(await revisions.count(),played[0].question.options.length);
          await revisions.nth(played[0].review.correct).check();
          await page.locator('[data-do=next-item]').click();
          await page.locator('[data-do=previous-item]').click();
          assert.ok(await revisions.nth(played[0].review.correct).isChecked(),'revised choice persists');
          played[0].choice=played[0].review.correct;
        } else {
          assert.equal(await revisions.count(),0);
          for (let i=0; i<total; i++) {
            assert.ok((await page.locator('#main').innerText()).includes(played[i].question.options[played[i].choice]));
            assert.equal(await page.locator('#main input[type=radio]').count(),0);
            if (i+1<total) await page.locator('[data-do=next-item]').click();
          }
        }
        await submit.click();
        await page.locator('dialog[open] #no').click();
        assert.equal(practiceRequests(requests.slice(from),'reviews').length,0);
        assert.equal(await page.locator('.clinical-feedback,[data-round-score]').count(),0);
        assert.equal((await completed()).length,beforeCount);
        await submit.click();
        await page.locator('dialog[open] #yes').click();
        const expected = played.filter(item=>item.choice===item.review.correct).length;
        assert.equal((await page.locator('[data-round-score]').innerText()).trim(),expected+' / '+total);
        assert.deepEqual(practiceRequests(requests.slice(from),'reviews').sort(),
          played.map(item=>'practice/reviews/'+item.question.id+'.json').sort());
        const emitted = (await completed()).slice(beforeCount);
        assert.deepEqual(new Set(emitted.map(e=>e.exerciseId)),new Set(played.map(item=>item.review.exerciseId)));
        assert.ok(emitted.every(e=>e.clinicalBankVersion===2));
        for (const [index,item] of played.entries()) {
          const feedback = await page.locator('.clinical-feedback').innerText();
          assert.ok(feedback.includes(item.review.feedback[item.choice]));
          const flashcard = page.locator('.study-feedback details.rule').last();
          await flashcard.locator('summary').click();
          assert.ok((await flashcard.innerText()).includes(item.review.feedback[item.review.correct]));
          assert.ok(await page.locator('.study-feedback a[href^="https://"]').count()>0);
          if (index+1<total) await page.locator('[data-do=next-item]').click();
        }
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth<=innerWidth+1));
        console.log(width+'px topic-first '+mode+' completed '+total+' real questions; edit/lock, review and network boundaries passed');
        await page.goto(site+'#home');await page.locator('.hero-cta').waitFor();
      }
      assert.ok(!requests.some(path=>path.endsWith('case-catalogue.json')),'learner fetched the retired full catalogue');
      assert.deepEqual(errors,[]);
    } finally { await page.close(); }
  }
} finally {
  if (browser) await browser.close();
  DB.close();
}
