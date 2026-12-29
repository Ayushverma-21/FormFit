import { chromium, firefox, webkit } from 'playwright-core';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { PDFDocument } from 'pdf-lib';
import { additions } from '../src/studio/tools.js';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const base = 'http://127.0.0.1:4173';
const c = createCanvas(420, 170),
  x = c.getContext('2d');
x.fillStyle = 'white';
x.fillRect(0, 0, 420, 170);
x.fillStyle = 'black';
x.font = 'bold 54px Arial';
x.fillText('FORMFIT 123', 20, 100);
const image = { name: 'text.png', mimeType: 'image/png', buffer: c.toBuffer('image/png') };
const face = createCanvas(420, 520),
  f = face.getContext('2d');
function oval(x, y, w, h, color) {
  f.fillStyle = color;
  f.beginPath();
  f.ellipse(x, y, w, h, 0, 0, 2 * Math.PI);
  f.fill();
}
f.fillStyle = '#bad2da';
f.fillRect(0, 0, 420, 520);
oval(210, 500, 196, 144, '#1d3a54');
oval(210, 340, 55, 98, '#b77451');
oval(210, 164, 113, 137, '#362b28');
oval(210, 203, 103, 140, '#df9d73');
oval(210, 93, 102, 49, '#362b28');
for (const x of [170, 250]) {
  oval(x, 194, 20, 10, 'white');
  oval(x, 194, 9, 10, '#291a1b');
  oval(x, 170, 24, 5, '#432317');
}
oval(210, 238, 11, 7, '#b77451');
oval(210, 277, 32, 7, '#923b37');
const portrait = { ...image, buffer: face.toBuffer('image/png') };
const doc = await PDFDocument.create();
doc.addPage([420, 170]).drawText('FORMFIT 123', { x: 30, y: 70, size: 40 });
const pdf = { name: 'form.pdf', mimeType: 'application/pdf', buffer: Buffer.from(await doc.save()) };
const scan = await PDFDocument.create();
scan
  .addPage([420, 170])
  .drawImage(await scan.embedPng(image.buffer), { x: 0, y: 0, width: 420, height: 170 });
const scanned = { ...pdf, buffer: Buffer.from(await scan.save()) };
for (const engine of [chromium, firefox, webkit]) {
  const browser = await engine.launch();
  try {
    const p = await browser.newPage({ acceptDownloads: true });
    p.setDefaultTimeout(12000);
    p.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 140)));
    p.on('response', (r) => {
      if (r.status() >= 400) console.log(r.status(), r.url());
    });
    await p.goto(base);
    const heavy = await p.evaluate(
      () =>
        performance
          .getEntriesByType('resource')
          .filter((e) => /engines|portrait-v1|wasm|tensorflow|tesseract/.test(e.name)).length,
    );
    assert.equal(heavy, 0);
    await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
    await p.context().setOffline(true);
    await p.reload({ waitUntil: 'domcontentloaded' });
    await p.locator('#tool-search').waitFor();
    await p.context().setOffline(false);
    console.log(engine.name(), 'offline home OK');
    for (const width of [320, 390, 768, 1024, 1440, 1920]) {
      await p.setViewportSize({ width, height: 800 });
      await p.goto(base + '/download');
      await p.locator('main svg[title],main figure svg').first().waitFor();
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), String(width));
    }
    console.log(engine.name(), 'download widths OK');
    if (engine !== chromium) continue;
    await p.addScriptTag({ path: 'node_modules/fix-webm-duration/fix-webm-duration.js' });
    const clip = {
      name: 'clip.webm',
      mimeType: 'video/webm',
      buffer: Buffer.from(
        await p.evaluate(async () => {
          const a = new AudioContext(),
            out = a.createMediaStreamDestination(),
            tone = a.createOscillator();
          tone.connect(out);
          tone.start();
          const c = document.createElement('canvas');
          c.width = 320;
          c.height = 180;
          const x = c.getContext('2d'),
            s = c.captureStream(24);
          s.addTrack(out.stream.getAudioTracks()[0]);
          const r = new MediaRecorder(s, { mimeType: 'video/webm;codecs=vp8,opus' }),
            parts = [];
          r.ondataavailable = (e) => parts.push(e.data);
          const done = new Promise((resolve) => (r.onstop = resolve));
          r.start();
          for (let i = 0; i < 30; i++) {
            x.fillStyle = 'rgb(' + i * 8 + ',10,150)';
            x.fillRect(0, 0, 320, 180);
            await new Promise((res) => setTimeout(res, 40));
          }
          r.stop();
          await done;
          tone.stop();
          await a.close();
          const fixed = await window.ysFixWebmDuration(new Blob(parts, { type: 'video/webm' }), 1200);
          return Array.from(new Uint8Array(await fixed.arrayBuffer()));
        }),
      ),
    };
    for (const { slug, engine: method } of additions) {
      try {
        await p.goto(base + '/' + slug);
        const inputs = p.locator('main input[type=file]');
        if (method === 'scan') {
          await p.locator('main figure svg').waitFor();
          assert.equal(await inputs.count(), 0);
          console.log('Desktop scanner handoff verified');
          continue;
        }
        if (slug !== 'qr-generator') await inputs.first().waitFor({ state: 'attached' });
        await p.waitForTimeout(350);
        const input =
          method === 'portrait'
            ? portrait
            : method === 'video'
              ? clip
              : slug === 'ocr-pdf'
                ? scanned
                : method === 'sign' || slug === 'pdf-text'
                  ? pdf
                  : image;
        if (slug === 'qr-generator') {
          await p.locator('main textarea').fill('https://form-fit-blue.vercel.app/');
          await p.getByText('Create PNG').click();
        } else
          await inputs
            .first()
            .setInputFiles(slug === 'duplicate-images' ? [image, { ...image, name: 'copy.png' }] : input);
        if (method === 'sign') await inputs.last().setInputFiles(image);
        const button = {
          sign: 'Apply signature',
          portrait: 'Remove background',
          text: 'Extract text',
          video: 'Export',
        }[method];
        if (button) await p.getByRole('button', { name: button, exact: true }).first().click();
        const link = p
          .locator('main a[download],main button')
          .filter({ hasText: /^Download$/ })
          .first();
        await Promise.race([
          link.waitFor({ timeout: 150000 }),
          p
            .locator('main [role=alert]')
            .first()
            .waitFor({ timeout: 150000 })
            .then(async () => {
              throw Error(await p.locator('main [role=alert]').first().innerText());
            }),
        ]);
        const [download] = await Promise.all([p.waitForEvent('download'), link.click()]);
        const bytes = readFileSync(await download.path()),
          name = download.suggestedFilename();
        assert.ok(bytes.length);
        if (name.endsWith('.png')) {
          const im = await loadImage(bytes);
          assert.equal(
            im.width,
            slug === 'qr-generator' ? 512 : method === 'video' ? 320 : slug === 'ai-upscaler' ? 840 : 420,
          );
          assert.equal(
            im.height,
            slug === 'qr-generator'
              ? 512
              : slug === 'image-expand'
                ? 420
                : method === 'portrait'
                  ? 520
                  : method === 'video'
                    ? 180
                    : slug === 'ai-upscaler'
                      ? 340
                      : 170,
          );
        }
        if (name.endsWith('.pdf'))
          assert.equal((await PDFDocument.load(bytes)).getPageCount(), 1);
        if (name.endsWith('.txt'))
          assert.match(bytes.toString(), slug === 'duplicate-images' ? /copy.png/ : /123/);
        if (name.endsWith('.gif')) assert.equal(bytes.subarray(0, 3).toString(), 'GIF');
        if (name.endsWith('.webm')) {
          assert.equal(bytes.readUInt32BE(0), 0x1a45dfa3);
          const info = await p
            .locator('main section video,main section audio')
            .last()
            .evaluate((v) => [v.videoWidth, v.videoHeight, v.readyState]);
          if (slug !== 'extract-audio')
            assert.deepEqual(
              info.slice(0, 2),
              slug === 'rotate-video' ? [180, 320] : slug === 'video-resizer' ? [640, 360] : [320, 180],
            );
          assert.ok(info[2] > 0);
          if (slug === 'extract-audio') {
            const level = await p.locator('main audio').evaluate(async (a) => {
              const context = new AudioContext();
              const buffer = await context.decodeAudioData(await (await fetch(a.src)).arrayBuffer());
              await context.close();
              return buffer.getChannelData(0).some((v) => Math.abs(v) > 0.01);
            });
            assert.ok(level, 'Audio was silent');
          }
          console.log(slug, info);
        }
        await p.getByRole('button', { name: 'Reset', exact: true }).first().click();
        console.log('PASS', slug, bytes.length);
      } catch (e) {
        console.log(
          'FAIL',
          slug,
          e.message.slice(0, 190),
          (await p.locator('main [role=alert]').allTextContents()).join(' '),
        );
        process.exitCode = 1;
      }
    }
  } catch (e) {
    console.log('FAIL', engine.name(), e.message.slice(0, 320));
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
}
