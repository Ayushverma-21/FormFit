import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { preview } from 'vite';

const server = await preview({ preview: { host: '127.0.0.1', port: 4196, strictPort: true } });
const origin = new URL(server.resolvedUrls.local[0]).origin;
const browser = await chromium.launch();
const state = page => page.evaluate(() => ({
  dark: document.documentElement.classList.contains('dark'),
  bg: getComputedStyle(document.documentElement).backgroundColor,
  bodyBg: getComputedStyle(document.body).backgroundColor,
  scheme: getComputedStyle(document.documentElement).colorScheme,
  meta: document.querySelector('meta[name="theme-color"]')?.content,
  saved: localStorage.getItem('formfit_theme'),
  icon: document.querySelector('link[rel="icon"]').getAttribute('href'),
  logos: Array.from(document.querySelectorAll('.ff-brand-logo img'), img => Math.round(-img.offsetLeft * 504 / img.parentElement.offsetWidth)),
  action: document.querySelector('#theme')?.getAttribute('aria-label'),
}));

try {
  // 1. Anti-flash: head script sets dark before the app bundle runs.
  {
    const context = await browser.newContext({ colorScheme: 'light' });
    await context.addInitScript(() => localStorage.setItem('formfit_theme', 'dark'));
    const page = await context.newPage();
    await page.route(/\/assets\/.*\.js$/, route => route.abort());
    await page.goto(origin);
    const result = await state(page);
    assert.equal(result.dark, true);
    assert.equal(result.bg, 'rgb(11, 17, 32)');
    assert.equal(result.scheme, 'dark');
    assert.equal(result.meta, '#0B1120');
    assert.equal(result.saved, 'dark');
    await context.close();
  }

  // 2. Light default independent of OS, and toggle persistence.
  {
    const context = await browser.newContext({ colorScheme: 'dark', viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(origin);
    await page.locator('main h1').first().waitFor();
    let result = await state(page);
    assert.equal(result.dark, false);
    assert.equal(result.action, 'Switch to dark theme');
    assert.equal(result.icon, '/favicon.svg');
    assert.equal(result.logos.length, 2);
    for (const x of result.logos) assert.ok(Math.abs(x - 32) <= 3);
    assert.equal(await page.locator('button#theme .lucide-moon, button#footer-theme .lucide-moon').count(), 2);
    assert.equal(await page.locator('select#theme').count(), 0);
    await page.emulateMedia({ colorScheme: 'light' });
    await page.waitForFunction(() => !document.documentElement.classList.contains('dark'));
    result = await state(page);
    assert.equal(result.meta, '#F8FAFC');

    await page.getByRole('button', { name: 'Accept All' }).click();
    await page.locator('#theme').click();
    await page.locator('html.dark').waitFor();
    result = await state(page);
    assert.equal(result.saved, 'dark');
    assert.equal(await page.locator('button#theme .lucide-sun, button#footer-theme .lucide-sun').count(), 2);
    assert.equal(result.icon, '/favicon-dark.svg');
    for (const x of result.logos) assert.ok(Math.abs(x - 559) <= 3);
    assert.equal(result.meta, '#0B1120');
    await page.waitForFunction(() => getComputedStyle(document.body).backgroundColor === 'rgb(11, 17, 32)');
    result = await state(page);
    assert.equal(result.bodyBg, 'rgb(11, 17, 32)');
    const styles = await page.evaluate(() => {
      const read = selector => {
        const css = getComputedStyle(document.querySelector(selector));
        return { properties: css.transitionProperty, durations: css.transitionDuration };
      };
      return {
        body: read('body'),
        card: read('.ff-card'),
        button: read('.ff-btn-primary'),
        nav: read('.ff-nav-link'),
      };
    });
    for (const [name, value] of Object.entries(styles)) {
      assert.ok(value.properties.split(', ').every(item => ['color', 'background-color', 'border-color', 'opacity', 'transform', 'box-shadow', 'none'].includes(item)), name + ': ' + value.properties);
      for (const duration of value.durations.split(', ')) {
        if (duration !== '0s') assert.equal(duration, '0.26s', name + ': ' + value.durations);
      }
    }

    await page.reload();
    await page.locator('html.dark').waitFor();
    result = await state(page);
    assert.equal(result.saved, 'dark');
    assert.equal(result.action, 'Switch to light theme');
    await page.goto(origin + '/articles');
    await page.locator('main h1').first().waitFor();
    assert.equal((await state(page)).dark, true);
    await page.locator('#footer-theme').click();
    await page.waitForFunction(() => !document.documentElement.classList.contains('dark'));
    result = await state(page);
    assert.equal(result.saved, 'light');
    assert.equal(result.meta, '#F8FAFC');
    await page.waitForFunction(() => getComputedStyle(document.body).backgroundColor === 'rgb(248, 250, 252)');
    await page.reload();
    await page.locator('main h1').first().waitFor();
    result = await state(page);
    assert.equal(result.dark, false);
    assert.equal(result.saved, 'light');
    assert.deepEqual(errors, []);
    await context.close();
  }

  // 3. Reduced motion removes transitions and animations.
  {
    const context = await browser.newContext({ reducedMotion: 'reduce', colorScheme: 'light' });
    const page = await context.newPage();
    await page.goto(origin);
    await page.locator('main h1').first().waitFor();
    await page.getByRole('button', { name: 'Accept All' }).click();
    await page.locator('#theme').click();
    await page.locator('html.dark').waitFor();
    const motion = await page.evaluate(() => {
      const read = selector => {
        const css = getComputedStyle(document.querySelector(selector));
        return { property: css.transitionProperty, duration: css.transitionDuration, animation: css.animationName };
      };
      return { body: read('body'), card: read('.ff-card'), button: read('.ff-btn-primary'), nav: read('.ff-nav-link') };
    });
    for (const [name, value] of Object.entries(motion)) {
      assert.equal(value.duration, '0s', name);
      assert.equal(value.animation, 'none', name);
    }
    await context.close();
  }
  console.log('Theme verification passed: anti-flash, manual themes, persistence, transitions, reduced motion');
} finally {
  await browser.close();
  server.httpServer.close();
}
