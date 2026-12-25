import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { chromium, firefox, webkit } from 'playwright-core';
import { preview } from 'vite';
import { chooseLanguage } from './language.mjs';

const server = await preview({ preview: { host: '127.0.0.1', port: 5198, strictPort: true } });
const origin = new URL(server.resolvedUrls.local[0]).origin;
const output = 'test-results/language';
mkdirSync(output, { recursive: true });
const rgb = hex => 'rgb(' + hex.match(/../g).map(value => parseInt(value, 16)).join(', ') + ')';
const palettes = {
  light: ['FFFFFF','64748B','0F172A','F0FDFA','F0FDFA','0F766E','0D9488'],
  dark: ['151E2E','64748B','F1F5F9','1C293B','1C293B','2DD4BF','2DD4BF'],
};
async function check(browser, engine, width) {
  const mobile = width < 1024;
  const page = await browser.newPage({
    viewport: { width, height: 720 }, hasTouch: mobile, colorScheme: 'light',
    locale: 'en-US', reducedMotion: 'reduce',
  });
  page.setDefaultTimeout(9000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('https://fonts.googleapis.com/**', route => route.fulfill({contentType:'text/css',body:''}));
  const path = '/photo-resizer?from=language';
  await page.goto(origin + path);
  await page.getByRole('button', { name: 'Accept All' }).click();
  const footer = page.locator('#footer-language');
  const popup = page.locator('#footer-language-list');
  const nav = page.locator(mobile ? '#mobile-language' : '#language');
  const menu = page.locator('[aria-controls=mobile-navigation]');
  const act = locator => mobile ? locator.tap() : locator.click();
  const css = (locator, property) => locator.evaluate((el, key) => getComputedStyle(el)[key], property);
  const size = () => page.evaluate(() => [document.documentElement.scrollHeight,document.querySelector('footer').offsetHeight]);
  const waitLang = lang => page.locator('html[lang=' + lang + ']').waitFor();
  await page.locator('main input[type=file]').first().setInputFiles('test-results/fixtures/landscape.jpg');
  const field = page.locator('#photo-control-1');
  await field.fill('333');
  await page.evaluate(() => window.scrollTo(0,document.body.scrollHeight));
  await page.evaluate(() => document.fonts.ready);
  for (const mode of ['light','dark']) {
    const [bg,line,text,hover,selected,ink,focus] = palettes[mode].map(rgb);
    await page.mouse.move(0,0);
    await footer.evaluate(el => el.blur());
    const native = page.locator('#photo-control-3');
    assert.equal(await css(native,'colorScheme'),mode);
    assert.equal(await css(native.locator('option:not(:checked)').first(),'color'),text);
    assert.equal(await css(native.locator('option:not(:checked)').first(),'backgroundColor'),bg);
    assert.equal(await css(footer,'backgroundColor'),bg);
    assert.equal(await css(footer,'color'),text);
    assert.equal(await css(footer,'borderTopColor'),line);
    const before = await size();
    await act(footer);
    await popup.waitFor();
    assert.deepEqual(await size(),before);
    assert.equal(await popup.getAttribute('data-side'),'top');
    assert.equal(await css(popup,'backgroundColor'),bg);
    const box = await popup.boundingBox();
    assert.ok(box.x >= 0 && box.x + box.width <= width && box.y >= 0 && box.y + box.height <= 720);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const chosen = popup.locator('[aria-selected=true]');
    const other = popup.locator('[aria-selected=false]');
    assert.equal(await css(chosen,'backgroundColor'),selected);
    assert.equal(await css(chosen,'color'),ink);
    assert.equal(await css(other,'color'),text);
    assert.equal(await chosen.locator('svg').count(),1);
    if (!mobile) {
      await other.hover();
      assert.equal(await css(other,'backgroundColor'),hover);
      await page.mouse.move(0,0);
    }
    await page.screenshot({ path: output + '/' + engine + '-' + width + '-' + mode + '.png' });
    await page.keyboard.press('ArrowDown');
    assert.equal(await css(other,'outlineColor'),focus);
    await page.keyboard.press('Escape');
    assert.equal(await footer.getAttribute('aria-expanded'),'false');
    assert.ok(await footer.evaluate(el => el === document.activeElement));
    await footer.press('Space');
    await footer.press('End');
    await footer.press('Enter');
    await waitLang('hi');
    assert.equal(await footer.textContent(),'हिन्दी');
    assert.equal(await field.inputValue(),'333');
    assert.equal(page.url(),origin + path);
    assert.equal(await page.evaluate(() => localStorage.getItem('formfit_lang')),'hi');
    await act(footer);
    assert.equal(await css(popup.locator('[lang=hi]'),'color'),ink);
    assert.equal(await css(popup.locator('[lang=en]'),'color'),text);
    await act(footer);
    await popup.waitFor({state:'hidden'});
    if (mobile) await act(menu);
    assert.equal(await nav.getAttribute('value'),'hi');
    await act(nav);
    await nav.press('Escape');
    assert.ok(await nav.isVisible());
    await chooseLanguage(nav,'en');
    await waitLang('en');
    if (mobile) await act(menu);
    assert.equal(await footer.textContent(),'English');
    assert.equal(await field.inputValue(),'333');
    assert.equal(await page.locator('html').evaluate(el => el.classList.contains('dark')),mode === 'dark');
    await act(footer);
    await page.mouse.click(3,350);
    await popup.waitFor({state:'hidden'});
    if (mode === 'light') {
      await act(footer);
      await page.emulateMedia({colorScheme:'dark'});
      await page.locator('html.dark').waitFor();
      assert.equal(await css(popup,'backgroundColor'),rgb('151E2E'));
      await footer.press('Escape');
    }
  }
  await page.locator('#theme').click();
  await chooseLanguage(footer,'hi');
  await waitLang('hi');
  await page.reload();
  await waitLang('hi');
  assert.equal(await footer.getAttribute('value'),'hi');
  assert.equal(await page.locator('#theme .lucide-sun').count(), 1);
  assert.equal(page.url(),origin + path);
  assert.deepEqual(errors,[]);
  console.log(engine,width,'language selector passed');
  await page.close();
}

try {
  const engines = { chromium, firefox, webkit };
  for (const name of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(engines)) {
    const browser = await engines[name].launch(name === 'chromium' && process.env.QA_CHROME ? {channel:'chrome'} : {});
    try {
      for (const width of [1280,320]) {
        try { await check(browser,name,width); }
        catch (error) { console.error(name,width,error); process.exitCode = 1; }
      }
    } finally { await browser.close(); }
  }
} finally { await server.close(); }
