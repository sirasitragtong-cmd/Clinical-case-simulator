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
  const portable = await readFile(new URL('../portable-demo/index.html', import.meta.url), 'utf8');
  for (const width of [320, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 880 } });
    try {
      await page.setContent(portable);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      for (const mode of ['training', 'competition']) {
        await page.locator('[data-do=' + mode + ']').first().click();
        await page.locator('[data-do=start]').click();
        for (let i = 0; i < 3; i++) {
          assert.equal(await page.locator('details.rule').count(), mode === 'training' ? 1 : 0);
          await page.locator('label.choice').first().click();
          await page.locator('[data-do=commit]').click();
          await page.locator('dialog[open] #yes').click();
        }
        assert.equal(await page.locator('article.lesson').count(), mode === 'training' ? 3 : 0);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
        await page.locator('[data-do=home]').click();
        console.log(width + 'px portable ' + mode + ' completed');
      }
    } finally { await page.close(); }
  }
} finally {
  if (browser) await browser.close();
  DB.close();
}
