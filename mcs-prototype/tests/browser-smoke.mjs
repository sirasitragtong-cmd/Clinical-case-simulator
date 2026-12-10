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
  const catalogue = JSON.parse(await readFile(new URL('../public/case-catalogue.json',import.meta.url),'utf8'));
  const cases = new Map(catalogue.demonstrations.map(q => [q.id, q]));
  const types = {html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',json:'application/json',svg:'image/svg+xml'};
  for (const width of [320, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 880 }, locale: 'th-TH', reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', async route => {
      const url = new URL(route.request().url());
      if (!url.href.startsWith(site)) return route.abort();
      const name = url.pathname.slice(new URL(site).pathname.length) || 'index.html';
      const source = name.startsWith('workspace/') ? '../public/'+name.slice(10) : '../portable-demo/'+name;
      const contentType = types[source.split('.').at(-1)];
      assert.ok(contentType && !name.includes('..'), 'unknown asset '+name);
      await route.fulfill({contentType,body:await readFile(new URL(source,import.meta.url))});
    });
    try {
      await page.addInitScript(() => {
        window.finishedCases=[];
        window.addEventListener('mcs:reading-complete',e=>window.finishedCases.push(e.detail));
      });
      await page.goto(site+'#home');
      await page.getByRole('heading',{name:'พื้นที่ฝึกของคุณ',exact:true}).waitFor();
      assert.equal(await page.locator('.hero-cta').innerText(),'ฝึกกับเคสผู้ป่วย');
      assert.equal(await page.locator('.hero-cta').getAttribute('href'),'#training');
      assert.ok(await page.locator('.hero-art').evaluate(image=>image.complete && image.naturalWidth>0));
      assert.equal(await page.locator('a[href="./workspace/"]').count(),0);
      assert.ok(await page.locator(width===320?'.bottom-nav':'.rail').isVisible());
      const seen = new Set();
      for (const mode of ['training', 'competition']) {
        await page.locator('.mode-card[data-do='+mode+']').click();
        const hasVariants = [...cases.values()].every(q=>q.variants?.length);
        const transitions = mode==='training'
          ? (hasVariants ? ['parallel-round','start','start'] : ['start','start']) : [];
        let precedingVariants = new Map();
        for (let round=0;round<=transitions.length;round++) {
          const currentVariants = new Map();
          const decisions = [];
          const roundCases = new Set();
          const beforeCount = await page.evaluate(()=>window.finishedCases.length);
          for (let i=0;i<3;i++) {
            const stage = page.locator('[data-clinical-case]');
            await stage.waitFor();
            const id = await stage.getAttribute('data-clinical-case');
            const family = cases.get(id);
            const variant = await stage.getAttribute('data-clinical-variant') || 'base';
            const q = variant === 'base' ? family : family?.variants?.find(v=>v.variantId===variant);
            assert.ok(q && !roundCases.has(id),'each decision should use a supplied authored patient form');
            currentVariants.set(id,variant);
            if(round===1 && transitions[0]==='parallel-round') {
              assert.ok(precedingVariants.has(id),'parallel practice reuses the same families');
              assert.notEqual(variant,precedingVariants.get(id),'parallel practice presents a different clinical decision');
            }
            roundCases.add(id);
            if(mode==='training')seen.add(id);
            assert.ok((await stage.innerText()).includes(q.title));
            const normalize = text => text.replace(/\s+/g,' ').trim();
            assert.ok(normalize(await stage.innerText()).includes(normalize(q.prompt)), 'visible patient case prompt');
            const choices = stage.locator('label.choice');
            assert.equal(await choices.count(),q.options.length);
            const selected = i===1 ? (q.correct+1)%q.options.length : q.correct;
            decisions.push({q,selected});
            assert.ok((await choices.nth(selected).innerText()).includes(q.options[selected].text));
            await choices.nth(selected).click();
            const commit = stage.locator('[data-do=commit]');
            await commit.click();
            if (i===0) {
              await page.locator('dialog[open] #no').click();
              assert.ok(await choices.nth(selected).locator('input').isChecked());
              await commit.click();
            }
            await page.locator('dialog[open] #yes').click();
            if(i<2){
              await page.waitForFunction(previous => document.querySelector('[data-clinical-case]')?.dataset.clinicalCase!==previous,id);
              const feedback = page.locator('#main .clinical-feedback');
              assert.equal(await feedback.count(),0,'case feedback stays sealed until full set submission');
              assert.equal(await page.evaluate(()=>window.finishedCases.length),beforeCount);
            }
          }
          const submit = page.locator('[data-do=submit-round]');
          await submit.waitFor();
          assert.equal(await page.locator('.round-review .clinical-feedback,[data-round-score]').count(),0);
          assert.equal(await page.evaluate(()=>window.finishedCases.length),beforeCount,'reviewing selections does not save completions');
          const revise = page.locator('#main [data-revise]');
          if(mode==='training'){
            const first = roundCases.values().next().value;
            await revise.first().click();
            assert.equal(await page.locator('[data-clinical-case]').getAttribute('data-clinical-case'),first);
            assert.equal(await page.locator('[data-clinical-case]').getAttribute('data-clinical-variant')||'base',currentVariants.get(first));
            assert.equal(await page.locator('#main .clinical-feedback').count(),0);
            const current = page.locator('[data-clinical-case]');
            const formId = currentVariants.get(first);
            const family = cases.get(first);
            const variant = formId==='base' ? family : family.variants.find(v=>v.variantId===formId);
            await current.locator('label.choice').nth(variant.correct).click();
            await current.locator('[data-do=commit]').click();
            await page.locator('dialog[open] #yes').click();
          }else assert.equal(await revise.count(),0,'competition answers stay locked');
          await submit.click();
          await page.locator('dialog[open] #no').click();
          assert.equal(await page.locator('[data-round-score]').count(),0);
          assert.equal(await page.evaluate(()=>window.finishedCases.length),beforeCount);
          await submit.click();
          await page.locator('dialog[open] #yes').click();
          assert.equal((await page.locator('[data-round-score]').innerText()).trim(),'2 / 3');
          const emitted = await page.evaluate(n=>window.finishedCases.slice(n),beforeCount);
          assert.deepEqual(new Set(emitted.map(e=>e.exerciseId)),roundCases);
          assert.ok(emitted.every(e=>e.clinicalBankVersion===2));
          const recaps = page.locator('.round-review .clinical-feedback');
          assert.equal(await recaps.count(),3);
          const cards = page.locator('#main .rule');
          assert.equal(await cards.count(),3,'full submission enables one flashcard per case');
          for(const [index,{q,selected}] of decisions.entries()){
            assert.ok((await recaps.nth(index).innerText()).includes(q.options[selected].feedback),'post-submit rationale matches selected authored form');
            await cards.nth(index).locator('summary').click();
            assert.ok((await cards.nth(index).innerText()).includes(q.options[q.correct].feedback),'flashcard uses the selected patient variant');
          }
          assert.equal(await recaps.locator('.clinical-sources a[href^="https://"]').count()>=3,true);
          assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
          precedingVariants=currentVariants;
          if(round<transitions.length)await page.locator('[data-do='+transitions[round]+']').click();
        }
        await page.locator('#main a[href="#home"]').last().click();
        console.log(width+'px clinical '+mode+' completed with references and verified scores');
      }
      assert.equal(seen.size,cases.size,'all clinical cases reachable from repeated training');
      assert.deepEqual(errors,[]);
    } finally { await page.close(); }
  }
} finally {
  if (browser) await browser.close();
  DB.close();
}
