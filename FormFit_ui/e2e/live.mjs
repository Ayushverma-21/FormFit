import { chromium } from 'playwright-core';
import { createCanvas } from '@napi-rs/canvas';
import { registry } from '../src/features/foundation/catalog.js';
import fs from 'node:fs';
const b = await chromium.launch();
const c = createCanvas(320, 240),
  ctx = c.getContext('2d');
ctx.fillStyle = 'orange';
ctx.fillRect(10, 10, 300, 220);
const file = { name: 'sample.png', mimeType: 'image/png', buffer: c.toBuffer('image/png') };
for (const [host, paths] of [
  [
    'resize-photo-seven',
    [
      'Photo Studio',
      'Doc Scanner',
      'Video Lab',
      'Clarity Lab',
      'BG Lab',
      'Exam & ID',
      'Pro Toolkit',
      'Creative Suite',
      'Beauty Studio',
      'AI Create',
      'Batch ZIP',
      'AI Avatars',
      'Collage & Meme',
      '/download',
      '/guides',
    ],
  ],
  ['form-fit-blue', ['/all-tools', '/articles', '/privacy', ...registry.map((t) => t.route)]],
]) {
  if (process.env.REFERENCE_ONLY && host === 'form-fit-blue') continue;
  const results = {};
  let i = 0;
  await Promise.all(
    Array.from({ length: 2 }, async () => {
      const p = await b.newPage();
      p.setDefaultTimeout(7000);
      while (i < paths.length) {
        const name = paths[i++];
        try {
          await p.goto('https://' + host + '.vercel.app' + (name.startsWith('/') ? name : '/'), {
            waitUntil: 'domcontentloaded',
            timeout: 45000,
          });
          await p.waitForTimeout(950);
          if (!name.startsWith('/')) await p.getByText(name, { exact: true }).first().click();
          await p.waitForTimeout(3000);
          if (
            ['Photo Studio', 'Doc Scanner', '/photo-resizer', '/white-background'].includes(name) &&
            (await p.locator('input[type=file]').count())
          ) {
            await p.locator('input[type=file]').last().setInputFiles(file);
            await p.waitForTimeout(900);
          }
          results[name] = [
            (await p.locator('body').innerText()).slice(0, 2200),
            await p.locator('input[type=file]').count(),
            await p.evaluate(() => !!navigator.serviceWorker.controller),
          ];
        } catch (e) {
          results[name] = [e.message.slice(0, 120)];
        }
        fs.writeFileSync('test-results/' + host + '.json', JSON.stringify(results, null, 2));
      }
    }),
  );
}
await b.close();
