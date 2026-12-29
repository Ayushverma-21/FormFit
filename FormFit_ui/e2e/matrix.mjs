import { preview } from 'vite';
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { chooseLanguage } from './language.mjs';
import { additions } from '../src/studio/tools.js';
let revision = 1;
const server = await preview({
  preview: { host: '127.0.0.1', port: 4181, strictPort: true },
  plugins: [
    {
      name: 'update-test',
      configurePreviewServer(s) {
        s.middlewares.use('/sw.js', (req, res) => {
          res.setHeader('Content-Type', 'application/javascript');
          res.end(readFileSync('dist/sw.js', 'utf8').replace('formfit-1', 'formfit-' + revision + '1'));
        });
      },
    },
  ],
});
const b = await chromium.launch();
const base = 'http://127.0.0.1:4181';
try {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  p.setDefaultTimeout(12000);
  p.on('pageerror', (e) => console.log('Error', e.message));
  await p.goto(base + '/download');
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await p.waitForFunction(() => navigator.serviceWorker.controller);
  const session = await p.context().newCDPSession(p);
  console.log('Installability', await session.send('Page.getInstallabilityErrors'));
  revision++;
  await p.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready;
    await reg.update();
  });
  await p.getByText(/Update ready/).waitFor();
  await Promise.all([p.waitForEvent('load'), p.getByRole('button', { name: 'Reload', exact: true }).click()]);
  console.log('Update reload OK');
  for (const path of [
    '/',
    '/download',
    '/all-tools',
    '/articles',
    '/ai-tools',
    '/video-tools',
    ...additions.map((t) => '/' + t.slug),
  ]) {
    await p.setViewportSize({ width: 1440, height: 850 });
    await p.goto(base + path);
    await p.waitForTimeout(230);
    for (const lang of ['en', 'hi']) {
      if (lang === 'hi') {
        await p.locator('#theme').click();
        await chooseLanguage(p.locator('#language'), 'hi');
        await p.waitForSelector('html.dark[lang=hi]');
      }
      for (const width of [320, 390, 768, 1024, 1440, 1920]) {
        await p.setViewportSize({ width, height: 850 });
        const overflow = await p.evaluate(() =>
          Math.max(
            document.documentElement.scrollWidth - innerWidth,
            document.querySelector('header.sticky').scrollWidth - innerWidth,
          ),
        );
        if (overflow > 1) {
          console.log('overflow', path, lang, width, overflow);
          process.exitCode = 1;
        }
      }
    }
    if (
      [
        '/download',
        '/video-compressor',
        '/document-scanner',
        '/image-to-text',
        '/background-remover',
        '/ai-tools',
      ].includes(path)
    ) {
      await p.addScriptTag({ path: createRequire(import.meta.url).resolve('axe-core/axe.min.js') });
      const issues = await p.evaluate(async () =>
        (
          await window.axe.run(document, {
            runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
          })
        ).violations.map((v) => [v.id, v.nodes[0].target]),
      );
      console.log('axe', path, JSON.stringify(issues));
    }
    console.log('checked', path);
  }
  const paths = await p.evaluate(async () => {
    const cache = await caches.open((await caches.keys()).find((s) => s.startsWith('formfit-')));
    return (await cache.keys()).map((r) => new URL(r.url).pathname);
  });
  assert.ok(paths.every((url) => url === '/' || /^\/(assets\/|icon-|favicon|manifest)/.test(url)));
  console.log('Public cache entries', paths.length);
} finally {
  await b.close();
  await server.close();
}
