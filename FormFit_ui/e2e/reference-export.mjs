import { chromium } from 'playwright-core';
import { createCanvas } from '@napi-rs/canvas';
import { PDFDocument } from 'pdf-lib';
import { readFileSync } from 'node:fs';
const c = createCanvas(320, 240),
  x = c.getContext('2d');
x.fillStyle = 'white';
x.fillRect(0, 0, 320, 240);
x.fillStyle = 'black';
x.font = '24px Arial';
x.fillText('Sample 123', 50, 120);
const file = { name: 'example.png', mimeType: 'image/png', buffer: c.toBuffer('image/png') };
const b = await chromium.launch();
for (const title of ['Doc Scanner', 'Photo Studio']) {
  const p = await b.newPage();
  p.setDefaultTimeout(15000);
  try {
    await p.goto('https://resize-photo-seven.vercel.app/', { waitUntil: 'domcontentloaded', timeout: 40000 });
    await p.getByText(title, { exact: true }).first().click();
    await p.waitForTimeout(3300);
    await p.locator('input[type=file]').last().setInputFiles(file);
    await p.waitForTimeout(1500);
    const download = p.waitForEvent('download', { timeout: 11000 }).catch(() => null);
    await p
      .getByText(title === 'Doc Scanner' ? /Download PDF \(1 page\)/ : /Apply & Export Photo/)
      .first()
      .click();
    const d = await download;
    if (d) {
      const data = readFileSync(await d.path());
      console.log(
        title,
        data.length,
        data.subarray(0, 6).toString('hex'),
        title === 'Doc Scanner' ? (await PDFDocument.load(data)).getPageCount() : '',
      );
    } else console.log(title, 'No download', (await p.locator('body').innerText()).slice(230, 550));
  } catch (e) {
    console.log(e.message.slice(0, 220));
  }
}
await b.close();
