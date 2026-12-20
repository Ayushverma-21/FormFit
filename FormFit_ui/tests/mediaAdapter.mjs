import { readFileSync } from 'node:fs';
import { createCanvas, Image, loadImage, DOMMatrix, Path2D, ImageData } from '@napi-rs/canvas';
import { JSDOM } from 'jsdom';
import assert from 'node:assert/strict';
import { inspectImageBlob } from '../src/utils/imageSafety.js';

const dom = new JSDOM('').window;
const native = Object.getOwnPropertyDescriptor(Image.prototype, 'src');
class FileImage extends Image {
  set src(value) {
    if (!value) return;
    fetch(value).then(res => res.arrayBuffer()).then(data => native.set.call(this, Buffer.from(data)))
      .catch(error => this.onerror?.(error));
  }
}
Object.assign(globalThis, { Image: FileImage, DOMMatrix, Path2D, ImageData,
  DOMParser:dom.DOMParser, XMLSerializer:dom.XMLSerializer,
  document:{ createElement(tag) { assert.equal(tag,'canvas'); return createCanvas(1,1); } },
});
export function fixture(name) {
  const ext = name.split('.').pop();
  const type = ({ jpg:'image/jpeg', docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document', pdf:'application/pdf', svg:'image/svg+xml', txt:'text/plain' })[ext] || 'image/' + ext;
  return new File([readFileSync('test-results/fixtures/' + name)], name, {type});
}
export async function decode(file) {
  return loadImage(Buffer.from(await file.arrayBuffer()));
}
export async function check(blob, mimeType, width, height) {
  assert.equal(blob.type, mimeType);
  assert.deepEqual(await inspectImageBlob(blob), {mimeType,width,height});
  const decoded = await decode(blob);
  assert.deepEqual([decoded.width,decoded.height],[width,height]);
}
