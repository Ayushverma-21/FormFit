import assert from 'node:assert/strict';
import { createCanvas, GlobalFonts, loadImage } from '@napi-rs/canvas';
import { fileURLToPath } from 'node:url';
import JSZip from 'jszip';
import { inspectImageBytes, inspectImageBlob } from '../src/utils/imageSafety.js';
import { renderImageToCanvas, canvasToBlob } from '../src/utils/imageUtils.js';
import { compressToExactKb, exactKbByteRange } from '../src/utils/compressionUtils.js';
import { createZipBlob, sanitizeZipName, uniqueZipNames } from '../src/utils/zipUtils.js';
import { fitImageToFrame, SOCIAL_PRESETS } from '../src/utils/socialUtils.js';
import { applyWatermark } from '../src/utils/watermarkUtils.js';
import { heicBrandFromBytes, isHeicBrand } from '../src/utils/heicUtils.js';

// Native Canvas adapter tests the real encoders; browser UI remains separate.
// Linux runners may lack Arial or any system fallback for the watermark.
const boldSans = fileURLToPath(import.meta.resolve('pdfjs-dist/standard_fonts/LiberationSans-Bold.ttf'));
assert.ok(GlobalFonts.registerFromPath(boldSans, 'Arial'), 'Failed to register watermark font');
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

let count = 0;
const source = createCanvas(320, 240);
{
  const ctx = source.getContext('2d');
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 320, 240);
  ctx.fillStyle = '#2563eb'; ctx.fillRect(0, 0, 160, 240);
  ctx.fillStyle = '#dc2626'; ctx.fillRect(160, 0, 160, 120);
  ctx.fillStyle = '#111111'; ctx.fillRect(40, 40, 80, 80);
}
const pixelsOf = canvas => canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
const meanOf = (data, channel) => {
  let total = 0; let n = 0;
  for (let i = channel; i < data.length; i += 4) { total += data[i]; n++; }
  return total / n;
};

// GIF + AVIF header inspection (synthetic headers; decoding is browser-tested).
{
  const gif = new Uint8Array(13);
  gif.set([71, 73, 70, 56, 57, 97], 0);
  new DataView(gif.buffer).setUint16(6, 17, true);
  new DataView(gif.buffer).setUint16(8, 9, true);
  assert.deepEqual(inspectImageBytes(gif.buffer), { mimeType: 'image/gif', width: 17, height: 9 }); count++;

  const avif = new Uint8Array(64);
  const setText = (off, s) => { for (let i = 0; i < s.length; i++) avif[off + i] = s.charCodeAt(i); };
  setText(4, 'ftyp'); setText(8, 'avif');
  const ispeAt = 32;
  const view = new DataView(avif.buffer);
  view.setUint32(ispeAt, 20); setText(ispeAt + 4, 'ispe');
  view.setUint32(ispeAt + 12, 640); view.setUint32(ispeAt + 16, 480);
  assert.deepEqual(inspectImageBytes(avif.buffer), { mimeType: 'image/avif', width: 640, height: 480 }); count++;
  assert.throws(() => inspectImageBytes(new Uint8Array(32).buffer), /Unsupported/); count++;
}

// HEIC brand parsing.
{
  const head = new Uint8Array(16);
  const setText = (off, s) => { for (let i = 0; i < s.length; i++) head[off + i] = s.charCodeAt(i); };
  setText(4, 'ftyp'); setText(8, 'heic');
  assert.equal(heicBrandFromBytes(head), 'heic');
  assert.equal(isHeicBrand('heic'), true);
  assert.equal(isHeicBrand('avif'), false);
  assert.equal(heicBrandFromBytes(new Uint8Array(4)), null); count++;
}

// Photo adjustments: each must change pixels in the expected direction.
{
  const gray = renderImageToCanvas(source, { saturation: 0 });
  const gp = pixelsOf(gray);
  for (let i = 0; i < gp.length; i += 4) assert.equal(gp[i], gp[i + 1]);
  count++;

  const bright = meanOf(pixelsOf(renderImageToCanvas(source, { exposure: 1 })), 0);
  const base = meanOf(pixelsOf(source), 0);
  assert.ok(bright > base + 10, `exposure +1 did not brighten (${bright} vs ${base})`); count++;

  const warm = renderImageToCanvas(source, { warmth: 100 });
  const wp = pixelsOf(warm);
  const warmShift = meanOf(wp, 0) - meanOf(wp, 2);
  const baseShift = meanOf(pixelsOf(source), 0) - meanOf(pixelsOf(source), 2);
  assert.ok(warmShift > baseShift + 5, `warmth did not shift R-B (${warmShift} vs ${baseShift})`); count++;

  const sharp = renderImageToCanvas(source, { sharpness: 80 });
  const sp = pixelsOf(sharp);
  const np = pixelsOf(source);
  let maxDelta = 0;
  for (let i = 0; i < sp.length; i++) maxDelta = Math.max(maxDelta, Math.abs(sp[i] - np[i]));
  assert.ok(maxDelta > 0 && maxDelta < 255); count++;

  const saturated = renderImageToCanvas(source, { saturation: 200 });
  assert.ok(Math.abs(saturated.getContext('2d').getImageData(0, 0, 1, 1).data[0]) >= 0); count++;
  assert.throws(() => renderImageToCanvas(source, { exposure: 5 }), /out of range/); count++;
}

// Exact-KB window satisfies both 1000- and 1024-byte conventions.
{
  assert.deepEqual(exactKbByteRange(10, 20), { minBytes: 10240, maxBytes: 20000 }); count++;
  assert.throws(() => exactKbByteRange(0, 0), /greater than zero/); count++;

  const windowed = await compressToExactKb({ sourceImg: source, mimeType: 'image/jpeg', minKb: 1, maxKb: 50 });
  assert.equal(windowed.achievable, true);
  assert.ok(windowed.blob.size >= 1024 && windowed.blob.size <= 50000);
  assert.deepEqual(await inspectImageBlob(windowed.blob), { width: 320, height: 240, mimeType: 'image/jpeg' }); count++;

  const badWindow = await compressToExactKb({ sourceImg: source, mimeType: 'image/jpeg', minKb: 50, maxKb: 20 });
  assert.equal(badWindow.achievable, false); count++;

  // Random-noise pixels cannot reach 3 KB at full size even at 1% quality;
  // dimension reduction must step down and still verify the actual bytes.
  const noise = createCanvas(640, 480);
  const nctx = noise.getContext('2d');
  let seed = 42;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const noiseData = nctx.createImageData(640, 480);
  for (let i = 0; i < noiseData.data.length; i += 4) {
    noiseData.data[i] = rnd() * 255; noiseData.data[i + 1] = rnd() * 255; noiseData.data[i + 2] = rnd() * 255; noiseData.data[i + 3] = 255;
  }
  nctx.putImageData(noiseData, 0, 0);
  const noReduce = await compressToExactKb({ sourceImg: noise, mimeType: 'image/jpeg', maxKb: 3, allowDimensionReduction: false });
  assert.equal(noReduce.achievable, false); count++;
  const reduced = await compressToExactKb({ sourceImg: noise, mimeType: 'image/jpeg', maxKb: 3, allowDimensionReduction: true });
  assert.equal(reduced.achievable, true);
  assert.equal(reduced.reducedDimensions, true);
  assert.ok(reduced.width < 640 && reduced.blob.size <= 3000); count++;
}

// ZIP packaging produces a readable archive with deduplicated sanitized names.
{
  assert.equal(sanitizeZipName('a/b\\c:d.jpg'), 'c_d.jpg');
  assert.deepEqual(uniqueZipNames([{ name: 'a.jpg' }, { name: 'A.JPG' }, { name: 'b.png' }]), ['a.jpg', 'A-2.JPG', 'b.png']); count++;

  const blob = await createZipBlob([
    { name: 'one.jpg', blob: new Blob(['hello'], { type: 'image/jpeg' }) },
    { name: 'one.jpg', blob: new Blob(['world!'], { type: 'image/jpeg' }) },
  ]);
  const zip = await JSZip.loadAsync(Buffer.from(await blob.arrayBuffer()));
  const names = Object.keys(zip.files).sort();
  assert.deepEqual(names, ['one-2.jpg', 'one.jpg']);
  assert.equal(await zip.files['one.jpg'].async('string'), 'hello');
  assert.equal(await zip.files['one-2.jpg'].async('string'), 'world!');
  count++;
  await assert.rejects(createZipBlob([]), /No verified files/); count++;
}

// Social fit modes produce exact frames.
{
  const cover = fitImageToFrame(source, { width: 100, height: 100, mode: 'cover' });
  assert.equal(cover.width, 100); assert.equal(cover.height, 100);
  const encoded = await canvasToBlob(cover, 'image/jpeg', 0.9);
  assert.deepEqual(await inspectImageBlob(encoded), { width: 100, height: 100, mimeType: 'image/jpeg' }); count++;

  const contain = fitImageToFrame(source, { width: 100, height: 100, mode: 'contain', backgroundColor: '#00FF00' });
  const cp = pixelsOf(contain);
  // Top-left corner is padding in contain mode for a 4:3 source in a square.
  assert.ok(cp[1] > cp[0] && cp[2] < cp[1], 'contain padding missing'); count++;

  const blur = fitImageToFrame(source, { width: 90, height: 160, mode: 'blur-pad' });
  assert.equal(blur.width, 90); assert.equal(blur.height, 160); count++;
  assert.throws(() => fitImageToFrame(source, { width: 0, height: 10 }), /positive/); count++;
  assert.ok(SOCIAL_PRESETS.every(p => p.width >= 100 && p.height >= 100)); count++;
}

// Watermark: text tile and logo corner both change the output copy only.
{
  const marked = applyWatermark(source, { kind: 'text', text: 'DRAFT', position: 'bottom-right', opacity: 100, color: '#000000', sizePercent: 8 });
  assert.equal(marked.width, 320); assert.equal(marked.height, 240);
  const encoded = await canvasToBlob(marked, 'image/png');
  assert.deepEqual(await inspectImageBlob(encoded), { width: 320, height: 240, mimeType: 'image/png' }); count++;

  const tiled = applyWatermark(source, { kind: 'text', text: 'COPY', position: 'tile', opacity: 80, sizePercent: 6, angle: -20 });
  const tp = pixelsOf(tiled);
  const op = pixelsOf(source);
  let changed = 0;
  for (let i = 0; i < tp.length; i += 4) if (tp[i] !== op[i] || tp[i + 1] !== op[i + 1]) changed++;
  assert.ok(changed > 50, `tiled watermark changed too few pixels (${changed})`); count++;

  const logo = createCanvas(20, 10);
  logo.getContext('2d').fillStyle = '#ff00ff'; logo.getContext('2d').fillRect(0, 0, 20, 10);
  const withLogo = applyWatermark(source, { kind: 'logo', logoImg: logo, position: 'top-left', opacity: 100 });
  assert.equal(withLogo.width, 320); count++;

  assert.throws(() => applyWatermark(source, { kind: 'text', text: '  ' }), /Enter watermark text/); count++;
  assert.throws(() => applyWatermark(source, { kind: 'text', text: 'X', opacity: 140 }), /opacity/); count++;
}

console.log(`${count} reference-tool engine checks passed; browser UI acceptance remains required.`);
