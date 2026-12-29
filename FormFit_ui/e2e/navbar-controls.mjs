import { categories, primaryItems } from './navigation.mjs';
import { chooseLanguage } from './language.mjs';
import assert from 'node:assert/strict';
import { chromium, firefox } from 'playwright-core';
import { preview } from 'vite';

const server = await preview({ preview: { host: '127.0.0.1', port: 5187 } });
const origin = server.resolvedUrls.local[0];

async function exercise(browser, mobile, channel) {
  const page = await browser.newPage({ viewport: { width: mobile ? 390 : 1440, height: 844 }, colorScheme: 'light' });
  const label = channel + (mobile ? ' mobile' : ' desktop');
  const errors = [];
  page.on('request', request => { if (new URL(request.url()).pathname.startsWith('/api/')) errors.push(request.url()); });
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(10000);
  const switchOnly = process.env.FORMFIT_SCENARIO === 'image-to-pdf';
  await page.goto(switchOnly ? new URL('/image-tools', origin).href : origin);
  await page.getByRole('button', { name: 'Reject All' }).click();
  const header = page.locator('header.sticky');
  const menu = header.locator('[aria-controls=mobile-navigation]');
  const nav = header.locator(mobile ? '#mobile-navigation' : '#desktop-navigation');
  const show = async () => {
    if (mobile && !(await nav.isVisible())) await menu.click();
  };
  const entry = () => page.evaluate(() => [location.href, history.state.key, history.length, scrollY]);
  const start = await entry();
  if (switchOnly) {
    await show();
    const prefix = mobile ? 'drawer-' : 'nav-';
    const image = nav.locator('[aria-controls=' + prefix + 'image]');
    const pdf = nav.locator('[aria-controls=' + prefix + 'pdf]');
    const controls = nav.locator(':scope > a, :scope > div > button');
    const bounds = () => controls.evaluateAll(items => items.map(el => {
      const { x, y, width, height } = el.getBoundingClientRect();
      return [x, y, width, height];
    }));
    const active = () => controls.evaluateAll(items => items
      .filter(el => el.matches('[aria-current=page],[data-active=true]'))
      .map(el => el.getAttribute('aria-controls')));
    const initial = await bounds();
    assert.deepEqual(await active(), [prefix + 'image']);
    await image.click();
    await pdf.click();
    assert.equal(await image.getAttribute('aria-expanded'), 'false');
    assert.equal(await pdf.getAttribute('aria-expanded'), 'true');
    assert.deepEqual(await bounds(), initial);
    await pdf.dblclick();
    assert.deepEqual(await entry(), start);
    assert.deepEqual(await active(), [prefix + 'image']);
    await nav.locator('a[href="/pdf-tools"]').click();
    await page.waitForURL(new URL('/pdf-tools', origin).href);
    await header.locator('[aria-controls=nav-pdf][data-active=true]').waitFor({ state: 'attached' });
    assert.equal(await header.locator('[data-trigger][aria-expanded=true]').count(), 0);
    assert.equal((await entry())[2], start[2] + 1);
    await show();
    assert.deepEqual(await active(), [prefix + 'pdf']);
    assert.deepEqual(await bounds(), initial);
    assert.deepEqual(errors, []);
    console.log(label, 'Image Tools to PDF Tools passed');
    await page.close();
    return;
  }
  if (mobile) {
    await menu.dblclick();
    assert.equal(await nav.isVisible(), false);
    await menu.click();
    await nav.waitFor();
    await menu.click();
    assert.equal(await nav.isVisible(), false);
  }
  await show();
  const language = header.locator(mobile ? '#mobile-language' : '#language');
  await page.evaluate(() => document.fonts.ready);
  const primaryBounds = () => nav.locator(':scope > a, :scope > div > button').evaluateAll(items =>
    items.map(item => {
      const { x, y, width, height } = item.getBoundingClientRect();
      return [x, y, width, height];
    }));
  const baseline = await primaryBounds();
  assert.equal(baseline.length, primaryItems.length);
  for (const lang of ['hi', 'en']) {
    await chooseLanguage(language,lang);
    await page.locator('html[lang=' + lang + ']').waitFor();
    assert.equal(await language.getAttribute('value'), lang);
    assert.deepEqual(await primaryBounds(), baseline);
  }
  if (mobile) await menu.click();
  for (const theme of ['dark', 'light', 'dark', 'light']) {
    await header.locator('#theme').click();
    await page.waitForFunction(dark => document.documentElement.classList.contains('dark') === dark, theme === 'dark');
    assert.equal(await header.locator(theme === 'dark' ? '#theme .lucide-sun' : '#theme .lucide-moon').count(), 1);
  }
  const search = header.locator('[aria-controls=tool-finder]');
  await search.dblclick();
  assert.equal(await search.getAttribute('aria-expanded'), 'false');
  assert.deepEqual(await entry(), start);
  await search.click();
  await header.locator('#navigation-search').fill('photo resizer');
  await header.locator('#matches a[href="/photo-resizer"]').click();
  await page.waitForURL('**/photo-resizer');
  await header.locator('#desktop-navigation [aria-controls=nav-image][data-active=true]').waitFor({state:'attached'});
  await page.keyboard.press('Control+k');
  await header.locator('#navigation-search').fill('photo resizer');
  const saved = await entry();
  await page.keyboard.press('Enter');
  await header.locator('#tool-finder').waitFor({state:'hidden'});
  assert.deepEqual(await entry(), saved);
  const logo = header.locator('a[aria-label=FormFit]');
  await logo.click();
  await page.waitForURL(origin);
  await show();
  const home = nav.locator('a[href="/"]');
  await nav.locator('a[href="/"][aria-current=page]').waitFor();
  await nav.locator('a[href="/articles"]').click();
  await page.waitForURL('**/articles');
  await show();
  await nav.locator('a[href="/articles"][aria-current=page]').waitFor();
  await home.click();
  await page.waitForURL(origin);
  await header.locator('#desktop-navigation a[href="/"][aria-current=page]').waitFor({state:'attached'});
  const current = await entry();
  await logo.dblclick();
  await show();
  await home.click();
  assert.deepEqual(await entry(), current);
  console.log(label, 'passed primary links, search and preferences');
  for (const category of categories) {
    const id = (mobile ? 'drawer-' : 'nav-') + category;
    const trigger = nav.locator('[aria-controls=' + id + ']');
    await show();
    const before = await entry();
    await trigger.dblclick();
    assert.equal(await trigger.getAttribute('aria-expanded'), 'false');
    await trigger.click();
    await nav.locator('#' + id).waitFor();
    const links = await nav.locator('#' + id + ' a').evaluateAll(items => items.map(a => a.pathname));
    assert.ok(links.length > 2);
    await page.keyboard.press('Escape');
    assert.deepEqual(await entry(), before);
    for (const path of links) {
      await show();
      assert.deepEqual(await primaryBounds(), baseline, path);
      await trigger.click();
      assert.deepEqual(await primaryBounds(), baseline, path);
      await nav.locator('#' + id + ' a[href="' + path + '"]').click();
      await page.waitForURL(new URL(path, origin).href);
      // History updates before React commits. The previous tool can already
      // belong to this category, so wait for the actual destination.
      const selected = path === '/' + category + '-tools'
        ? '[aria-controls=nav-' + category + '][data-active=true]'
        : 'a[href="' + path + '"][aria-current=page]';
      await header.locator('#desktop-navigation ' + selected).first().waitFor({state:'attached'});
      await page.locator('main h1').first().waitFor();
      assert.equal(await header.locator('[data-trigger][aria-expanded=true]').count(), 0, path);
      const active = await header.locator('#desktop-navigation button[data-active=true]').evaluateAll(items => items.map(el => el.getAttribute('aria-controls')));
      assert.deepEqual(active, path === '/all-tools' ? [] : ['nav-' + category], path);
      assert.equal(await header.locator('#desktop-navigation > a[aria-current]').count(), 0, path);
    }
    console.log(label, category, links.length, 'links passed');
  }
  assert.deepEqual(errors, []);
  await page.close();
}

try {
  await Promise.all((process.argv.length > 2 ? process.argv.slice(2) : ['firefox', 'chrome', 'msedge']).map(async channel => {
    const browser = channel === 'firefox' ? await firefox.launch() : await chromium.launch(channel === 'chromium' ? {} : { channel });
    try {
      for (const mobile of [false, true]) {
        try { await exercise(browser, mobile, channel); }
        catch (error) {
          console.error(channel, mobile, browser.contexts().at(-1)?.pages()[0]?.url(), error);
          process.exitCode = 1;
        }
      }
    } finally { await browser.close(); }
  }));
} finally { await server.close(); }
