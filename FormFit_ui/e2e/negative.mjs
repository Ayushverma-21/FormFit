import { chromium } from 'playwright-core';
import { preview } from 'vite';
import { additions } from '../src/studio/tools.js';
import assert from 'node:assert/strict';
const base = 'http://127.0.0.1:4182';
const s = await preview({ preview: { port: 4182, host: '127.0.0.1', strictPort: true } });
const b = await chromium.launch();
try {
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  p.setDefaultTimeout(8000);
  for (const { engine, slug } of additions) {
    if (slug === 'qr-generator' || engine === 'scan') continue; // Mobile corruption case in scanner.mjs
    try {
      await p.goto(base + '/' + slug);
      const input = p.locator('main input[type=file]');
      await input.first().waitFor({ state: 'attached' });
      await p.waitForTimeout(250);
      const [name, mimeType] =
        engine === 'video'
          ? ['bad.webm', 'video/webm']
          : engine === 'sign' || slug.endsWith('pdf') || slug === 'pdf-text'
            ? ['bad.pdf', 'application/pdf']
            : ['bad.png', 'image/png'];
      const bad = { name, mimeType, buffer: Buffer.from('invalid') };
      await input.first().setInputFiles(bad);
      if (engine === 'sign')
        await input.last().setInputFiles({ ...bad, name: 'bad.png', mimeType: 'image/png' });
      if (slug !== 'image-to-text' && ['text', 'sign'].includes(engine))
        await p.locator('main fieldset .ff-btn-primary').first().click();
      await p.locator('main [role=alert]').first().waitFor();
      assert.equal(await p.locator('main a[download]').count(), 0);
      console.log('Rejected', slug);
    } catch (e) {
      console.log('FAIL', slug, e.message.slice(0, 140));
      process.exitCode = 1;
    }
  }
  await p.goto(base + '/image-to-text');
  const data = await p.evaluate(() => {
    const c = document.createElement('canvas');
    c.width = 640;
    c.height = 160;
    const x = c.getContext('2d');
    x.fillStyle = 'white';
    x.fillRect(0, 0, 640, 160);
    x.fillStyle = 'black';
    x.font = '64px Nirmala UI';
    x.fillText('भारत सरकार 123', 35, 105);
    return c.toDataURL().split(',')[1];
  });
  const png = { name: 'test.png', mimeType: 'image/png', buffer: Buffer.from(data, 'base64') };
  await p.locator('main input[type=file]').first().setInputFiles(png);
  await p.locator('main select').first().selectOption('hin');
  await p.getByRole('button', { name: 'Extract text' }).click();
  const result = await p.locator('main textarea').inputValue({ timeout: 30000 });
  console.log('Hindi OCR', result);
  await p.goto(base + '/ai-upscaler');
  await p.locator('main input[type=file]').first().setInputFiles(png);
  await p.getByRole('button', { name: 'Cancel', exact: true }).click();
  await p.waitForTimeout(500);
  assert.equal(await p.locator('main a[download]').count(), 0);
  console.log('Cancelled');
  await p.goto(base + '/denoise');
  for (let i = 0; i < 2; i++) {
    await p.locator('main input[type=file]').first().setInputFiles(png);
    await p.locator('main a[download]').waitFor();
    await p.getByRole('button', { name: 'Reset', exact: true }).click();
  }
  console.log('Repeated processing OK');
} finally {
  await b.close();
  await s.close();
}
