// Run after npm run build. Serve only the local release during the audit.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { preview } from 'vite';
import { chooseLanguage } from './language.mjs';
import { examCategories } from '../src/data/examCategories.js';
import { pageMetadata } from '../src/utils/seoPages.js';
import { sitemap, siteOrigin } from '../scripts/seoOutput.mjs';

const browser = await chromium.launch();
let server;
try {
  server = await preview({ preview: { host: '127.0.0.1', port: 4189, strictPort: true } });
  const page = await browser.newPage({ baseURL: 'http://127.0.0.1:4189' });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  page.on('request', req => {
    if (['fetch', 'xhr'].includes(req.resourceType())) errors.push(req.url());
  });
  page.on('response', res => {
    if (res.status() >= 400) errors.push(res.url());
  });
  const section = page.locator('section[aria-labelledby="explore-exams"]');
  const cards = section.locator('a');
  const filters = section.locator('button');
  const language = page.locator('button[aria-haspopup=listbox]:visible').first();
  await page.goto('/');
  await page.getByRole('button', { name: 'Reject All' }).click();
  await filters.nth(2).click();
  await chooseLanguage(language, 'hi');
  await section.getByText('रेलवे', { exact: true }).waitFor();
  assert.equal(await cards.count(), 1);
  await chooseLanguage(language, 'en');
  await filters.first().click();
  for (const [width, columns] of [[320,1],[390,1],[768,2],[1024,3],[1440,3]]) {
    await page.setViewportSize({ width, height: 900 });
    const boxes = await cards.evaluateAll(nodes => nodes.map(n => [n.offsetTop,n.offsetHeight]));
    assert.equal(boxes.length, 6);
    for (let i = 0; i < 6; i += columns) {
      assert.equal(boxes.filter(([top,h]) => top === boxes[i][0] && h === boxes[i][1]).length, columns);
    }
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  for (const theme of ['dark', 'light']) {
    await page.selectOption('#theme', theme);
    await page.waitForFunction(dark => document.documentElement.classList.contains('dark') === dark, theme === 'dark');
    await page.waitForTimeout(300);
    assert.equal(await cards.first().evaluate(n => getComputedStyle(n).backgroundColor), theme === 'dark' ? 'rgb(22, 27, 34)' : 'rgb(255, 255, 255)');
  }
  const neighbor = () => cards.nth(1).evaluate(n => [n.offsetLeft,n.offsetTop,n.offsetHeight]);
  const before = await neighbor();
  await cards.first().hover();
  await page.waitForTimeout(300);
  assert.deepEqual(await neighbor(), before);
  const transform = () => cards.first().locator('img').evaluate(n => getComputedStyle(n).transform);
  assert.match(await transform(), /1\.03/);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForTimeout(300);
  assert.equal(await transform(), 'none');
  const xml = sitemap(examCategories.map(c => pageMetadata(c.path)), siteOrigin('https://example.test'));
  for (const [i, category] of examCategories.entries()) {
    await page.goto('/exam-tools');
    await filters.nth(i + 1).click();
    await cards.nth(1).waitFor({ state: 'detached' });
    const card = cards.first();
    assert.equal(await card.getAttribute('href'), category.path);
    await card.scrollIntoViewIfNeeded();
    const img = card.locator('img');
    assert.deepEqual(await img.evaluate(async n => { await n.decode(); return [n.naturalWidth,n.naturalHeight]; }), [640,360]);
    if (i === 0) await card.press('Enter');
    else await card.click();
    await page.waitForURL('**' + category.path);
    await page.getByRole('heading', { level: 1, name: category.name.en, exact: true }).waitFor();
    assert.equal(await page.evaluate(() => scrollY), 0);
    assert.equal(await page.locator('#desktop-navigation [aria-current]').count(), 1);
    assert.equal(await page.locator('#desktop-navigation [aria-current]').getAttribute('aria-controls'), 'nav-exam');
    await chooseLanguage(language, 'hi');
    await page.getByRole('heading', { level: 1, name: category.name.hi }).waitFor();
    assert.equal(new URL(page.url()).pathname, category.path);
    await chooseLanguage(language, 'en');
    const response = await page.reload();
    const html = await response.text();
    assert(html.includes('property="og:image" content=') && html.includes(category.image));
    assert.equal(new URL(await page.locator('link[rel=canonical]').getAttribute('href')).pathname, category.path);
    assert.equal(await page.title(), pageMetadata(category.path).title);
    assert(xml.includes(category.path + '</loc>'));
    assert.equal(await page.locator('meta[property="og:image"]').getAttribute('content').then(v => new URL(v).pathname), category.image);
    assert.equal(await page.locator('main .ff-tool-grid a').count(), 6);
    await page.locator('main header img').evaluate(n => n.decode());
    await page.setViewportSize({ width: 320, height: 740 });
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.setViewportSize({ width: 1440, height: 900 });
    console.log(category.slug, 'passed');
  }
  await page.goto('/');
  await page.getByRole('link', { name: /Compress image to 100 KB/ }).click();
  await page.getByRole('heading', { level: 1, name: 'Compress image to 100 KB' }).waitFor();
  assert.deepEqual(errors, []);
  await page.route('**/exams/ssc.webp', route => route.abort());
  await page.goto('/exam-tools/ssc');
  await page.locator('main header [role=img]').waitFor();
  console.log('Exam categories passed');
} finally {
  await browser.close();
  server?.httpServer.close();
}
