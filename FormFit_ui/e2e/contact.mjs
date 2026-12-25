import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { preview } from 'vite';
import { chooseLanguage } from './language.mjs';
import { contactCopy } from '../src/features/foundation/content/contactContent.js';

const server = await preview({ preview: { host: '127.0.0.1', port: 4219, strictPort: true } });
const browser = await chromium.launch();
try {
  for (const width of [320, 768, 1280]) {
    const page = await browser.newPage({ viewport: { width, height: 850 }, reducedMotion: 'reduce' });
    page.setDefaultTimeout(7000);
    let requests = 0;
    await page.route('**/api/contact', async route => {
      assert.equal(route.request().method(), 'POST');
      const body = route.request().postDataJSON();
      assert.equal(body.subject, '');
      assert.equal(body.website, '');
      requests++;
      await route.fulfill(requests % 2 ? { status: 502, json: { code: 'failed' } }
        : { status: 202, json: { code: 'accepted', reference: 'mock' } });
    });
    await page.goto(server.resolvedUrls.local[0] + 'contact');
    await page.getByRole('button', { name: 'Accept All' }).click();
    const form = page.locator('main form[action="/api/contact"]');
    const submit = form.locator('button[type=submit]');
    for (const lang of ['en','hi']) {
      if (lang === 'hi') await chooseLanguage(page.locator('#footer-language'), lang);
      const copy = contactCopy[lang].form;
      for (const theme of ['light','dark']) {
        const dark = theme === 'dark';
        if (await page.locator('html.dark').count() !== Number(dark)) await page.locator('#theme').click();
        await page.locator(dark ? 'html.dark' : 'html:not(.dark)').waitFor();
        const email = form.locator('[name=email]');
        await email.fill('wrong');
        await submit.click();
        await form.getByText(copy.errors.email).waitFor();
        assert.equal(await form.locator('[aria-invalid=true]').count(), 3);
        assert.equal(await email.evaluate(el => getComputedStyle(el).borderBottomWidth), '1px');
        await form.locator('[name=name]').fill('Test Visitor');
        await email.fill('visitor@example.org');
        const message = form.locator('textarea');
        await message.fill('Can you help with resizing?');
        await submit.click();
        await form.getByText(copy.status.failed).waitFor();
        assert.equal(await message.inputValue(), 'Can you help with resizing?');
        await submit.click();
        await form.getByText(copy.status.sent).waitFor();
        assert.equal(await message.inputValue(), '');
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        assert.ok(await page.evaluate(() => !JSON.stringify([localStorage, sessionStorage]).includes('visitor@example.org')));
      }
    }
    assert.equal(requests, 8);
    console.log(width, 'both languages and themes passed');
    await page.close();
  }
} finally {
  await browser.close();
  server.httpServer.close();
}
