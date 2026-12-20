import assert from 'node:assert/strict';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { loadImageFromFile, canvasToBlob, downloadBlob } from '../src/utils/imageUtils.js';

const canvas = createCanvas(37, 23);
const png = await canvas.encode('png');
const jpeg = await canvas.encode('jpeg');
const file = new File([png], 'fixture.png', { type: 'image/png' });
const original = { create: URL.createObjectURL, revoke: URL.revokeObjectURL, Image: globalThis.Image };
const active = new Set();
URL.createObjectURL = blob => { const url = original.create(blob); active.add(url); return url; };
URL.revokeObjectURL = url => { active.delete(url); original.revoke(url); };
let checks = 0;
async function check(name, run) {
  await run();
  assert.equal(active.size, 0, `${name}: unreleased URL`);
  checks++;
  console.log(`PASS ${name}`);
}
const decoded = (width, height) => class {
  set src(value) { this.naturalWidth = width; this.naturalHeight = height; queueMicrotask(() => this.onload?.()); }
};
try {
  await check('declared-type rejection before file bytes are read', async () => {
    let read = false;
    await assert.rejects(loadImageFromFile({ size: 1, type: 'text/plain', name: 'fake.png', arrayBuffer() { read = true; } }), /Unsupported/);
    assert.equal(read, false);
  });
  await check('byte-size rejection before file bytes are read', async () => {
    let read = false;
    await assert.rejects(loadImageFromFile({ size: 50 * 1024 * 1024 + 1, type: 'image/png', arrayBuffer() { read = true; } }), /50 MB/);
    assert.equal(read, false);
  });
  await check('MIME mismatch rejected before decoder allocation', async () => {
    globalThis.Image = class { constructor() { assert.fail('Decoder must not be allocated'); } };
    await assert.rejects(loadImageFromFile(new File([png], 'fake.jpg', { type: 'image/jpeg' })), /declared file format/);
  });
  await check('decoder constructor and source assignment failures release URLs', async () => {
    globalThis.Image = class { constructor() { throw new Error('constructor failure'); } };
    await assert.rejects(loadImageFromFile(file), /constructor failure/);
    globalThis.Image = class { set src(value) { throw new Error('assignment failure'); } };
    await assert.rejects(loadImageFromFile(file), /assignment failure/);
  });
  await check('decoder errors and invalid decoded dimensions release URLs', async () => {
    globalThis.Image = class { set src(value) { queueMicrotask(() => this.onerror?.()); } };
    await assert.rejects(loadImageFromFile(file), /Could not decode/);
    for (const [width, height, error] of [[0, 23, /positive whole/], [6000, 6000, /safety limit/], [38, 23, /file header/], [23, 37, /file header/]]) {
      globalThis.Image = decoded(width, height);
      await assert.rejects(loadImageFromFile(file), error);
    }
  });
  await check('JPEG axis swap accepted and successful URL owned by caller', async () => {
    globalThis.Image = decoded(23, 37);
    const result = await loadImageFromFile(new File([jpeg], 'oriented.jpg', { type: 'image/jpeg' }));
    assert.equal(result.width, 23);
    assert.equal(active.size, 1);
    assert.equal(result.img.onload, null);
    assert.equal(result.img.onerror, null);
    URL.revokeObjectURL(result.url);
  });
  // Actual native decoding supplements the failure simulations; neither is browser QA.
  globalThis.Image = class {
    set src(url) {
      fetch(url).then(response => response.arrayBuffer()).then(bytes => loadImage(Buffer.from(bytes))).then(image => {
        this.naturalWidth = image.width; this.naturalHeight = image.height; this.onload?.();
      }).catch(() => this.onerror?.());
    }
  };
  await check('actual PNG decode and encoder validation release temporary URLs', async () => {
    const result = await loadImageFromFile(file);
    assert.deepEqual([result.width, result.height, result.mimeType], [37, 23, 'image/png']);
    URL.revokeObjectURL(result.url);
    const blob = await canvasToBlob(canvas, 'image/png');
    assert.ok(blob.size > 0);
  });
  await check('valid header followed by decoder rejection releases its URL', async () => {
    globalThis.Image = class { set src(value) { queueMicrotask(() => this.onerror?.()); } };
    await assert.rejects(loadImageFromFile(new File([png.subarray(0, 33)], 'corrupt.png', { type: 'image/png' })), /Could not decode/);
  });
  await check('browser format fallback and wrong encoded dimensions rejected', async () => {
    const fallback = { width: 37, height: 23, toBlob: callback => callback(new Blob([png], { type: 'image/png' })) };
    await assert.rejects(canvasToBlob(fallback, 'image/webp'), /cannot encode/);
    await assert.rejects(canvasToBlob({ ...fallback, width: 38 }, 'image/png'), /Encoded image dimensions/);
  });
  await check('download success and DOM failures release URLs', async () => {
    const previousDocument = globalThis.document, previousTimeout = globalThis.setTimeout;
    try {
      for (const failure of [null, 'create', 'append', 'click']) {
        let removed = false, scheduled;
        const anchor = { click() { if (failure === 'click') throw new Error('click'); }, remove() { removed = true; } };
        globalThis.document = {
          createElement() { if (failure === 'create') throw new Error('create'); return anchor; },
          body: { appendChild() { if (failure === 'append') throw new Error('append'); } },
        };
        globalThis.setTimeout = callback => { scheduled = callback; };
        if (failure) assert.throws(() => downloadBlob(file, 'output.png'), new RegExp(failure));
        else { downloadBlob(file, 'output.png'); downloadBlob(file, 'output.png'); assert.equal(anchor.download, 'output.png'); }
        assert.equal(active.size, 1);
        assert.equal(removed, failure !== 'create');
        scheduled();
        assert.equal(active.size, 0);
      }
    } finally { globalThis.document = previousDocument; globalThis.setTimeout = previousTimeout; }
  });
} finally {
  for (const url of active) original.revoke(url);
  URL.createObjectURL = original.create; URL.revokeObjectURL = original.revoke;
  globalThis.Image = original.Image;
}
console.log(`${checks} image-loading/encoding lifecycle checks passed; real-browser acceptance remains pending.`);
