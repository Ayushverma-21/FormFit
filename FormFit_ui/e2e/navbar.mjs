import { categories, primaryItems, desktopWidth } from './navigation.mjs';
import { chooseLanguage } from './language.mjs';
import assert from 'node:assert/strict';
import { firefox } from 'playwright-core';
import { preview } from 'vite';

const server = process.env.FORMFIT_URL ? null : await preview({ preview: { host: '127.0.0.1', port: 5196 } });
const origin = process.env.FORMFIT_URL || new URL(server.resolvedUrls.local[0]).origin;
const browser = await firefox.launch();
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  if (server) {
    page.on('request', request => { if (new URL(request.url()).pathname.startsWith('/api/')) errors.push(request.url()); });
  }
  page.setDefaultTimeout(10000);
  await page.goto(origin);
  await page.getByRole('button', { name: 'Reject All' }).click();
  await page.evaluate(() => document.fonts.ready);
  const entry = () => page.evaluate(() => [location.href, history.state.key, history.length, scrollY]);
  const desktop = page.locator('#desktop-navigation');
  const home = desktop.locator('> a').first();
  const initial = await entry();
  await home.dblclick();
  assert.deepEqual(await entry(), initial);

  for (const width of [320, 390, 768, 1024, desktopWidth - 1, desktopWidth, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    if (width < desktopWidth) await page.locator('[aria-controls=mobile-navigation]').click();
    const nav = width < desktopWidth ? page.locator('#mobile-navigation') : desktop;
    const controls = nav.locator(':scope > a, :scope > div > button');
    const bounds = () => controls.evaluateAll(items => items.map(item => {
      const { x, y, width, height } = item.getBoundingClientRect();
      return [x, y, width, height];
    }));
    const before = await bounds();
    assert.equal(before.length, primaryItems.length);
    for (const lang of ['hi', 'en']) {
      await chooseLanguage(page.locator(width < desktopWidth ? '#mobile-language' : '#language'), lang);
      await page.locator('html[lang=' + lang + ']').waitFor();
      assert.deepEqual(await bounds(), before);
    }
    for (const trigger of await nav.locator('button.ff-nav-link').all()) {
      await trigger.click({ clickCount: 10 });
      assert.equal(await trigger.getAttribute('aria-expanded'), 'false');
      await trigger.click();
      await trigger.dblclick();
      assert.equal(await trigger.getAttribute('aria-expanded'), 'true');
      assert.deepEqual(await bounds(), before);
      await nav.evaluate(el => Promise.all(el.getAnimations({ subtree: true }).map(a => a.finished)));
      assert.deepEqual(await controls.evaluateAll(items => items.map(item =>
        getComputedStyle(item).boxShadow !== 'none')), primaryItems.map(item => item === '/'));
    }
    await nav.evaluate(el => {
      const buttons = el.querySelectorAll('button.ff-nav-link');
      for (let i = 0; i < 12; i++) buttons[i % buttons.length].click();
    });
    assert.deepEqual(await bounds(), before);
    await page.keyboard.press('Escape');
    assert.deepEqual(await entry(), initial);
    console.log('Stable controls at', width);
  }

  const guides = desktop.locator('a[href="/articles"]');
  await guides.dblclick();
  await desktop.locator('a[href="/articles"][aria-current=page]').waitFor();
  const articles = await entry();
  assert.equal(articles[2], initial[2] + 1);
  await guides.dblclick();
  assert.deepEqual(await entry(), articles);
  await page.goBack();
  await desktop.locator('a[href="/"][aria-current=page]').waitFor();
  await page.goForward();
  await desktop.locator('a[href="/articles"][aria-current=page]').waitFor();
  await home.click();
  await desktop.locator('a[href="/"][aria-current=page]').waitFor();
  const primary = desktop.locator(':scope > a, :scope > div > button');
  const boxes = () => Promise.all(primaryItems.map((_, i) => primary.nth(i).boundingBox()));
  const baseline = await boxes();
  for (const category of categories) {
    const trigger = desktop.locator('[aria-controls=nav-' + category + ']');
    await trigger.click();
    await desktop.locator('a[href="/' + category + '-tools"]').click();
    await page.waitForURL('**/' + category + '-tools');
    await desktop.locator('[aria-controls=nav-' + category + '][data-active=true]').waitFor();
    assert.equal(await desktop.locator(':scope > a[aria-current], :scope > div > button[data-active=true]').count(), 1);
    assert.deepEqual(await boxes(), baseline);
    const current = await entry();
    await trigger.click();
    await desktop.locator('a[href="/' + category + '-tools"]').click();
    assert.deepEqual(await entry(), current);
  }
  await page.reload();
  await desktop.locator('[aria-controls=nav-' + categories.at(-1) + '][data-active=true]').waitFor();
  assert.deepEqual(await boxes(), baseline);
  for (const theme of ['dark','light']) {
    await page.locator('#theme').click();
    await page.waitForFunction(dark => document.documentElement.classList.contains('dark') === dark, theme === 'dark');
    assert.deepEqual(await boxes(), baseline);
  }

  for (const [path, category] of [['/pdf-merger', 'pdf'], ['/image-tools/signature-resizer', 'exam']]) {
    await page.goto(origin + path);
    await desktop.locator('[aria-controls=nav-' + category + '][data-active=true]').waitFor();
    assert.equal(await home.getAttribute('aria-current'), null);
    await desktop.locator('[aria-controls=nav-' + category + ']').click();
    const saved = await entry();
    await desktop.locator('#nav-' + category + ' a[aria-current=page]').click();
    assert.deepEqual(await entry(), saved);
  }

  const image = desktop.locator('[aria-controls=nav-image]');
  const photo = desktop.locator('a[href="/photo-resizer"]');
  await image.click();
  await photo.click();
  await page.waitForURL('**/photo-resizer');
  await desktop.locator('[aria-controls=nav-image][data-active=true]').waitFor();
  const file = page.locator('main input[type=file]').first();
  await file.setInputFiles({ name: 'test.png', mimeType: 'image/png', buffer: await page.screenshot() });
  const widthInput = page.locator('#photo-control-1');
  await widthInput.fill('333');
  await page.evaluate(() => window.scrollTo(0, 200));
  const saved = await entry();
  const field = await widthInput.elementHandle();
  for (let i = 0; i < 10; i++) {
    await image.click();
    await photo.click();
    assert.deepEqual(await entry(), saved);
    assert.equal(await field.evaluate(el => el.isConnected && el.value), '333');
    assert.equal(await image.getAttribute('aria-expanded'), 'false');
  }
  assert.deepEqual(errors, []);
  console.log('Repeated tool selections preserved history, scroll and uploaded image settings');
} finally {
  await browser.close();
  await server?.close();
}
