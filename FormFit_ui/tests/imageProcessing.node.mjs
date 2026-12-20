import assert from 'node:assert/strict';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { compressToTargetRange } from '../src/utils/compressionUtils.js';
import { inspectImageBlob } from '../src/utils/imageSafety.js';
import { renderImageToCanvas, canvasToBlob } from '../src/utils/imageUtils.js';
import { createPhotoSheet, photoSheetLayout } from '../src/utils/passportUtils.js';
import { PDFDocument } from 'pdf-lib';
import { planExamImage } from '../src/utils/examPlan.js';

// Native Canvas adapter tests actual encoded output; browser interaction is separate.
globalThis.document = { createElement: tag => {
  assert.equal(tag, 'canvas');
  return createCanvas(1, 1);
} };
globalThis.Image = class {
  set src(url) {
    fetch(url).then(response => response.arrayBuffer()).then(buffer => loadImage(Buffer.from(buffer))).then(image => {
      this.naturalWidth = this.width = image.width;
      this.naturalHeight = this.height = image.height;
      this.onload?.();
    }).catch(() => this.onerror?.());
  }
};
const source = createCanvas(320, 240);
const ctx = source.getContext('2d');
ctx.fillStyle = '#ffffff'; ctx.fillRect(0,0,320,240);
ctx.fillStyle = '#2563eb'; ctx.fillRect(0,0,160,120);
let count = 0;
for (const mimeType of ['image/jpeg', 'image/png', 'image/webp']) {
  const result = await compressToTargetRange({ sourceImg: source, targetWidth: 160, targetHeight: 120, mimeType, maxBytes: 20000 });
  assert.equal(result.achievable, true);
  assert.deepEqual(await inspectImageBlob(result.blob), { width: 160, height: 120, mimeType });
  assert.ok(result.blob.size <= 20000);
  const decoded = await loadImage(Buffer.from(await result.blob.arrayBuffer()));
  assert.equal(decoded.width, 160); assert.equal(decoded.height, 120);
  console.log(`PASS real ${mimeType} resize and byte target`); count++;
}
const impossible = await compressToTargetRange({ sourceImg: source, mimeType: 'image/png', maxBytes: 1 });
assert.equal(impossible.achievable, false); count++;
const transformed = renderImageToCanvas(source, { cropArea: { x:0, y:0, width:160, height:120 }, rotation:90 });
const rotated = await canvasToBlob(transformed, 'image/png');
assert.deepEqual(await inspectImageBlob(rotated), { width:120, height:160, mimeType:'image/png' }); count++;
assert.throws(() => renderImageToCanvas(source, { cropArea: { x:300, y:0, width:40, height:20 } }), /inside/); count++;
const highQuality = await canvasToBlob(source, 'image/jpeg', 1);
const monochrome = renderImageToCanvas(source, { bwThreshold: 128 });
const monochromePixels = monochrome.getContext('2d').getImageData(0, 0, 320, 240).data;
for (let index = 0; index < monochromePixels.length; index += 4) {
  assert.ok(monochromePixels[index] === 0 || monochromePixels[index] === 255);
  assert.equal(monochromePixels[index], monochromePixels[index + 1]);
  assert.equal(monochromePixels[index], monochromePixels[index + 2]);
}
count++;
const unchanged = renderImageToCanvas(source);
const originalPixels = ctx.getImageData(0, 0, 320, 240).data;
const outputPixels = unchanged.getContext('2d').getImageData(0, 0, 320, 240).data;
let maxDelta = 0;
for (let index = 0; index < originalPixels.length; index++) maxDelta = Math.max(maxDelta, Math.abs(originalPixels[index] - outputPixels[index]));
assert.ok(maxDelta <= 1, `Identity transform changed a channel by ${maxDelta}`); count++;
const minimumTarget = await compressToTargetRange({ sourceImg: source, mimeType: 'image/jpeg', minBytes: highQuality.size, maxBytes: highQuality.size, initialQuality: 0.88 });
assert.equal(minimumTarget.achievable, true);
assert.equal(minimumTarget.actualBytes, highQuality.size); count++;

const sheetOptions = { widthMm: 40, heightMm: 30, dpi: 150, paper: '4x6', copies: 6 };
const layout = photoSheetLayout(sheetOptions);
assert.equal(layout.width, 600); assert.equal(layout.height, 900);
assert.equal(layout.positions.length, 6);
assert.ok(layout.positions.every(position => position.x + layout.photoWidth <= layout.width && position.y + layout.photoHeight <= layout.height)); count++;
assert.throws(() => photoSheetLayout({ ...sheetOptions, copies: 100 }), /do not fit/); count++;
assert.throws(() => photoSheetLayout({ ...sheetOptions, widthMm: NaN }), /finite/); count++;
await assert.rejects(createPhotoSheet(source, { ...sheetOptions, widthMm: 35, heightMm: 45 }), /aspect ratio/); count++;
const sheet = await createPhotoSheet(source, sheetOptions);
assert.deepEqual(await inspectImageBlob(sheet.jpg), { width: 600, height: 900, mimeType: 'image/jpeg' });
const pdf = await PDFDocument.load(await sheet.pdf.arrayBuffer());
assert.equal(pdf.getPageCount(), 1);
assert.ok(Math.abs(pdf.getPage(0).getWidth() - 288) < 0.001);
assert.ok(Math.abs(pdf.getPage(0).getHeight() - 432) < 0.001); count++;
console.log(`${count} native image/photo-sheet checks passed; browser QA remains required.`);

// Exercise preset planning through the actual encoder, not just calculated sizes.
const preset = planExamImage({ dimension_unit: 'px', max_width: 160, max_height: 160, max_file_size_bytes: 20000, allowed_formats: ['png'] }, source);
const examOutput = await compressToTargetRange({ sourceImg: source, ...preset });
assert.equal(examOutput.achievable, true);
assert.deepEqual(await inspectImageBlob(examOutput.blob), { width: 160, height: 120, mimeType: 'image/png' });
console.log('PASS exam preset preserves source proportions through actual PNG encoding');
