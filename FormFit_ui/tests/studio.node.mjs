import assert from 'node:assert/strict';
import { createCanvas, Image, loadImage } from '@napi-rs/canvas';
import { JSDOM } from 'jsdom';
import { contrastRatio, createCollage, processImage, sampleColor, scaledSize } from '../src/utils/imageStudio.js';
import { cutout, exportPhoto, readPhoto } from '../src/utils/background.js';
import { staticSvg } from '../src/utils/studioSvg.js';
import { pageGif } from '../src/utils/pageGif.js';
import { studioTools } from '../src/features/foundation/studioCatalog.js';
import { foundationTools } from '../src/features/foundation/catalog.js';

const { window } = new JSDOM();
globalThis.DOMParser = window.DOMParser;
globalThis.XMLSerializer = window.XMLSerializer;
globalThis.document = { createElement: () => createCanvas(1, 1) };
globalThis.Image = class extends Image {
  set src(url) {
    fetch(url).then(res => res.arrayBuffer()).then(bytes => { super.src = Buffer.from(bytes); })
      .catch(() => this.onerror?.());
  }
};

const source = createCanvas(120, 80);
const ctx = source.getContext('2d');
ctx.fillStyle = '#2563EB';
ctx.fillRect(0, 0, 100, 80);
const file = new File([source.toBuffer('image/png')], 'test.png', { type: 'image/png' });
const options = { mime: 'image/png', percent: 200, color: '#ffffff', top: 'Hello', bottom: 'FormFit', columns: 2, gap: 10 };
const decode = async result => loadImage(Buffer.from(await result.blob.arrayBuffer()));
const raster = async result => {
  const image = await decode(result);
  const canvas = createCanvas(image.width, image.height);
  canvas.getContext('2d').drawImage(image, 0, 0);
  return canvas;
};

for (const tool of studioTools) {
  assert.ok(foundationTools.some(t => t.slug === tool.slug));
  for (const language of ['en', 'hi']) assert.ok(tool[language].every(value => value.trim()));
}
assert.deepEqual(sampleColor(source, 5, 6), { hex: '#2563EB', rgb: 'rgb(37, 99, 235)', opacity: 100 });
assert.equal(sampleColor(source, 119, 1).opacity, 0);
assert.equal(contrastRatio('#000000', '#ffffff'), 21);
assert.equal(contrastRatio('#123456', '#123456'), 1);
assert.throws(() => scaledSize(6000, 4000, 2));
assert.throws(() => scaledSize(50, 50, 0));
const enlarged = await processImage(file, 'image-enlarger', options);
assert.equal((await decode(enlarged)).width, 240);
assert.equal(enlarged.height, 160);
for (const config of [{ unit: 'px', width: 60 }, { unit: '%', percent: 50 }]) {
  const item = await processImage(file, 'bulk-image-resizer', { ...options, ...config, mime: 'image/jpeg' });
  assert.equal(item.blob.type, 'image/jpeg');
  assert.equal((await decode(item)).height, 40);
  assert.equal(item.width, 60);
}
const photo = await readPhoto(file);
const mask = createCanvas(1,1);
await cutout(mask,photo);
URL.revokeObjectURL(photo.url);
const white = await raster(await exportPhoto(mask,'#ffffff','image/png'));
assert.equal(sampleColor(white, 119, 10).hex, '#FFFFFF');
assert.equal(sampleColor(white, 5, 5).hex, '#2563EB');
const meme = await raster(await processImage(file, 'meme-generator', options));
assert.notDeepEqual(meme.getContext('2d').getImageData(0, 0, 120, 20).data, ctx.getImageData(0, 0, 120, 20).data);
await assert.rejects(processImage(file, 'meme-generator', { ...options, top: '', bottom: '' }));
const collage = await raster(await createCollage([file, file], options, () => true));
assert.equal(collage.width, 1310);
assert.equal(sampleColor(collage, 655, 25).hex, '#FFFFFF');
assert.equal(sampleColor(collage, 700, 25).hex, '#2563EB');
const vector = await processImage(file, 'png-to-svg', options);
assert.match(await vector.blob.text(), /<path fill="#2563eb"/);
const svgFile = new File([vector.blob], 'sample.svg', { type: 'image/svg+xml' });
const png = await raster(await processImage(svgFile, 'svg-converter', { ...options, percent: 100 }));
assert.equal(sampleColor(png, 15, 10).hex, '#2563EB');
assert.equal(sampleColor(png, 119, 10).opacity, 0);
for (const child of ['<script/>', '<image href="other.png"/>', '<path onclick="test"/>', '<style/>', '<rect fill="url(#a)"/>']) {
  assert.throws(() => staticSvg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10">' + child + '</svg>'));
}
assert.throws(() => staticSvg('<svg xmlns="http://www.w3.org/2000/svg" width="99999" height="99999"/>'));
// Force multiple LZW dictionary resets and GIF data sub-block boundaries.
const pattern = ctx.createImageData(120, 80);
for (let i = 0; i < pattern.data.length; i += 4) {
  const n = i / 4;
  pattern.data.set([n & 255, (n * 19) & 255, (n * 73) & 255, 255], i);
}
ctx.putImageData(pattern, 0, 0);
const gif = await raster({ blob: pageGif(source) });
const decoded = gif.getContext('2d').getImageData(0, 0, 120, 80).data;
for (let i = 0; i < decoded.length; i += 4) {
  assert.equal(decoded[i], Math.round((pattern.data[i] >> 5) * 255 / 7));
  assert.equal(decoded[i + 1], Math.round((pattern.data[i + 1] >> 5) * 255 / 7));
  assert.equal(decoded[i + 2], (pattern.data[i + 2] >> 6) * 85);
}
console.log('PASS eight studio tools and GIF page encoding with real image bytes');
