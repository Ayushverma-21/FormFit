import { preview } from 'vite';
import { chromium, devices } from 'playwright-core';
import { readFileSync } from 'node:fs';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { PDFDocument } from 'pdf-lib';
import assert from 'node:assert/strict';
const server = await preview({
  preview: { port: 4190, host: '127.0.0.1', strictPort: true },
});
const browser = await chromium.launch();
try {
  const p = await browser.newPage({ ...devices['Pixel 5'], viewport: { width: 390, height: 844 } });
  p.setDefaultTimeout(15000);
  const sample = createCanvas(640, 400),
    x = sample.getContext('2d');
  x.fillStyle = '#252525';
  x.fillRect(0, 0, 640, 400);
  x.fillStyle = 'white';
  x.beginPath();
  x.moveTo(55, 40);
  x.lineTo(590, 80);
  x.lineTo(530, 360);
  x.lineTo(80, 370);
  x.fill();
  x.fillStyle = 'black';
  x.fillRect(120, 180, 350, 16);
  const doc = {
    name: 'paper.png',
    mimeType: 'image/png',
    buffer: sample.toBuffer('image/png'),
  };
  const button = (name) => p.getByRole('button', { name, exact: true });
  async function download(locator) {
    const [d] = await Promise.all([
      p.waitForEvent('download'),
      locator.click(),
    ]);
    return readFileSync(await d.path());
  }
  await p.goto('http://127.0.0.1:4190/document-scanner');
  await p
    .locator('main input[type=file]')
    .first()
    .setInputFiles([doc, { ...doc, name: 'second.png' }]);
  await button('Corner 1').press('ArrowRight');
  await button('Rotate right').click();
  await p.getByRole('combobox',{name:'Mode'}).selectOption('B&W');
  await button('Page PNG').click();
  const image = await loadImage(
    await download(p.locator('main a[download$=".png"]')),
  );
  assert.ok(image.width < image.height && image.height < 640);
  console.log('cropped rotated PNG', image.width, image.height);
  await button('Confirm page').click();
  await button('Confirm page').click();
  await p.getByRole('combobox',{name:'Paper'}).selectOption('Letter');
  await p.locator('main input[type=range]').last().fill('18');
  await button('Later 1').click();
  await button('Create PDF').click();
  const pdf = await PDFDocument.load(
    await download(p.locator('main a[download$=".pdf"]')),
  );
  assert.equal(pdf.getPageCount(), 2);
  assert.deepEqual(pdf.getPage(0).getSize(), { width: 612, height: 792 });
  await button('Delete 1').click();
  assert.equal(await button('Page 2').count(), 0);
  console.log('Letter, margin, reorder and delete OK');
  x.fillStyle = 'white';
  x.fillRect(0, 0, 640, 400);
  x.fillStyle = 'red';
  x.fillRect(150, 100, 300, 200);
  await p.goto('http://127.0.0.1:4190/white-background');
  await p
    .locator('main input[type=file]')
    .first()
    .setInputFiles({ ...doc, buffer: sample.toBuffer('image/png') });
  await button('Remove background').click();
  await button('Download').waitFor();
  x.fillStyle = '#0066ff';
  x.fillRect(0, 0, 640, 400);
  await p
    .locator('main input[type=file]')
    .last()
    .setInputFiles({ ...doc, buffer: sample.toBuffer('image/png') });
  await p.waitForFunction(
    () => document.querySelector('main select')?.value === 'picture',
  );
  const output = await loadImage(await download(button('Download')));
  x.drawImage(output, 0, 0);
  assert.deepEqual([...x.getImageData(0, 0, 1, 1).data], [0, 102, 255, 255]);
  assert.deepEqual([...x.getImageData(300, 200, 1, 1).data], [255, 0, 0, 255]);
  await p.locator('main select').first().selectOption('#0000FF');
  await p.locator('main select').last().selectOption('image/jpeg');
  const jpeg = await download(button('Download'));
  assert.equal(jpeg.readUInt16BE(0), 0xffd8);
  console.log('Custom image, foreground and JPEG OK');
} finally {
  await browser.close();
  await server.close();
}
