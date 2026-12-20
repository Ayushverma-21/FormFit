import assert from 'node:assert/strict';
import { createCanvas } from '@napi-rs/canvas';
import { inspectImageBlob, inspectImageBytes, assertImageDimensions } from '../src/utils/imageSafety.js';
import { validateImageFile, renderImageToCanvas, detectSignatureBoundingBox } from '../src/utils/imageUtils.js';
import { compressToTargetRange } from '../src/utils/compressionUtils.js';

let checks = 0;
async function check(name, fn) { await fn(); checks++; console.log(`PASS ${name}`); }
const canvas = createCanvas(37, 23);
const context = canvas.getContext('2d');
context.fillStyle = '#2563eb'; context.fillRect(0, 0, 37, 23);
for (const format of ['png', 'jpeg', 'webp']) {
  await check(`actual ${format} bytes and dimensions`, async () => {
    const blob = new Blob([await canvas.encode(format)], { type: `image/${format}` });
    assert.deepEqual(await inspectImageBlob(blob), { mimeType: `image/${format}`, width: 37, height: 23 });
  });
}
await check('reject corrupt bytes and empty file', async () => {
  await assert.rejects(inspectImageBlob(new Blob(['not an image'])), /malformed/);
  await assert.rejects(inspectImageBlob(new Blob([])), /nonempty/);
});
await check('reject unsupported declared types', () => {
  assert.equal(validateImageFile(new File(['x'], 'fake.jpg', { type: 'text/plain' })).valid, false);
  assert.equal(validateImageFile(new File(['x'], 'file.svg', { type: 'image/svg+xml' })).valid, false);
});
await check('reject oversized PNG header before decode', async () => {
  const bytes = new Uint8Array(await canvas.encode('png'));
  new DataView(bytes.buffer).setUint32(16, 13000);
  assert.throws(() => inspectImageBytes(bytes.buffer), /safety limit/);
});
await check('reject unsafe pixel area and nonfinite dimensions', () => {
  for (const size of [[6000,6000], [Infinity,3], [NaN,4], [0,5], [2.5,3]]) {
    assert.throws(() => assertImageDimensions(...size));
  }
});
await check('reject unsafe source before allocating canvas', () => {
  assert.throws(() => renderImageToCanvas({ naturalWidth: 6000, naturalHeight: 6000 }), /safety limit/);
});
await check('reject invalid targets before rendering', async () => {
  const invalid = await compressToTargetRange({ minBytes: 20, maxBytes: 10 });
  assert.equal(invalid.achievable, false);
  for (const maxBytes of [-1, Infinity, NaN, 0]) {
    await assert.rejects(compressToTargetRange({ maxBytes }));
  }
});
await check('release canvas buffers after rendering failures', () => {
  const originalDocument = globalThis.document;
  try {
    for (const failure of ['source-context', 'source-draw', 'output-context', 'output-draw', 'pixels']) {
      const allocated = [];
      globalThis.document = { createElement: () => {
        const output = allocated.length === 1;
        const buffer = { width: 0, height: 0, getContext: () => {
          if (failure === (output ? 'output-context' : 'source-context')) return null;
          return {
            translate() {}, rotate() {}, scale() {},
            drawImage() { if (failure === (output ? 'output-draw' : 'source-draw')) throw new Error('draw failure'); },
            getImageData() { throw new Error('pixel failure'); },
          };
        } };
        allocated.push(buffer);
        return buffer;
      } };
      assert.throws(() => renderImageToCanvas({ width: 37, height: 23 }, { bwThreshold: 128 }), /unavailable|failure/);
      assert.ok(allocated.length > 0);
      for (const buffer of allocated) assert.deepEqual([buffer.width, buffer.height], [1, 1], failure);
    }
  } finally { globalThis.document = originalDocument; }
});
await check('release signature inspection canvas on success and failure', () => {
  const originalDocument = globalThis.document;
  try {
    for (const failure of [false, true]) {
      const buffer = createCanvas(1, 1);
      globalThis.document = { createElement: () => buffer };
      if (failure) {
        buffer.getContext = () => null;
        assert.throws(() => detectSignatureBoundingBox(canvas), /unavailable/);
      } else {
        assert.deepEqual(detectSignatureBoundingBox(canvas), { x: 0, y: 0, width: 37, height: 23 });
      }
      assert.deepEqual([buffer.width, buffer.height], [1, 1]);
    }
  } finally { globalThis.document = originalDocument; }
});
console.log(`${checks} image safety checks passed (native codec; not browser QA).`);
