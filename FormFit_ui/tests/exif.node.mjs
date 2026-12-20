import assert from 'node:assert/strict';
import { readImageExif, readTiffExif } from '../src/utils/exifReader.js';

// Synthetic metadata only: no personal files or real location/device data.
function tiff(little = true) {
  const bytes = new Uint8Array(26);
  const view = new DataView(bytes.buffer);
  bytes.set(little ? [73, 73] : [77, 77]);
  view.setUint16(2, 42, little);
  view.setUint32(4, 8, little);
  view.setUint16(8, 1, little);
  view.setUint16(10, 0x0112, little); // orientation, inline SHORT
  view.setUint16(12, 3, little);
  view.setUint32(14, 1, little);
  view.setUint16(18, 6, little);
  return bytes;
}
const concat = (...parts) => Buffer.concat(parts.map(part => Buffer.from(part)));
function jpeg(metadata) {
  const payload = concat([69, 120, 105, 102, 0, 0], metadata);
  const length = Buffer.alloc(2); length.writeUInt16BE(payload.length + 2);
  return concat([255, 216, 255, 225], length, payload, [255, 217]);
}
function png(metadata) {
  const length = Buffer.alloc(4); length.writeUInt32BE(metadata.length);
  // CRC and pixel decoding are outside this metadata parser's remit.
  return concat([137,80,78,71,13,10,26,10], length, Buffer.from('eXIf'), metadata, Buffer.alloc(4), Buffer.alloc(4), Buffer.from('IEND'), Buffer.alloc(4));
}
function webp(metadata) {
  const size = Buffer.alloc(4); size.writeUInt32LE(metadata.length);
  const chunk = concat(Buffer.from('EXIF'), size, metadata, Buffer.alloc(metadata.length % 2));
  const length = Buffer.alloc(4); length.writeUInt32LE(chunk.length + 4);
  return concat(Buffer.from('RIFF'), length, Buffer.from('WEBP'), chunk);
}
const arrayBuffer = bytes => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
let count = 0;
function check(name, run) { run(); count++; console.log(`PASS EXIF ${name}`); }
check('little/big endian and sliced buffers', () => {
  for (const little of [true, false]) {
    const padded = concat([0, 0, 0], tiff(little), [0]);
    const rows = readTiffExif(padded.subarray(3, 29));
    assert.equal(rows.length, 1);
    assert.equal(rows[0].name, 'Orientation');
    assert.equal(rows[0].value, 6);
  }
});
check('JPG, PNG and WebP container extraction', () => {
  for (const wrap of [jpeg, png, webp]) {
    const rows = readImageExif(arrayBuffer(wrap(tiff())));
    assert.equal(rows.length, 1);
    assert.equal(rows[0].value, 6);
    assert.equal(rows[0].block, 1);
  }
});
check('invalid headers, empty and unsupported inputs', () => {
  assert.throws(() => readTiffExif(new Uint8Array(7)), /Invalid/);
  const bad = tiff(); bad[0] = 0;
  assert.throws(() => readTiffExif(bad), /byte order/);
  assert.throws(() => readImageExif(new ArrayBuffer(0)), /nonempty/);
  assert.throws(() => readImageExif(arrayBuffer(Buffer.from('not image data'))), /supports/);
});
check('directory offsets and cycles', () => {
  const bad = tiff();
  new DataView(bad.buffer).setUint32(4, 1000, true);
  assert.throws(() => readTiffExif(bad), /outside/);
  const cycle = tiff();
  new DataView(cycle.buffer).setUint32(22, 8, true);
  assert.throws(() => readTiffExif(cycle), /Cyclic/);
});
check('entry count and external field bounds', () => {
  const bad = tiff(); const view = new DataView(bad.buffer);
  view.setUint16(8, 513, true);
  assert.throws(() => readTiffExif(bad), /tag safety/);
  view.setUint16(8, 1, true);
  view.setUint16(12, 2, true);
  view.setUint32(14, 100, true);
  view.setUint32(18, 26, true);
  assert.throws(() => readTiffExif(bad), /outside/);
  view.setUint32(14, 1048577, true);
  assert.throws(() => readTiffExif(bad), /field exceeds/);
});
check('binary previews are explicitly truncated', () => {
  const bytes = new Uint8Array(126); bytes.set(tiff());
  const view = new DataView(bytes.buffer);
  view.setUint16(10, 0x927c, true);
  view.setUint16(12, 7, true);
  view.setUint32(14, 100, true);
  view.setUint32(18, 26, true);
  bytes.fill(171, 26);
  const [row] = readTiffExif(bytes);
  assert.equal(row.truncated, true);
  assert.equal(row.value.split(' ').length, 64);
  assert.equal(row.count, 100);
});
check('nested GPS rationals and zero denominators', () => {
  const bytes = new Uint8Array(52); bytes.set(tiff());
  const view = new DataView(bytes.buffer);
  view.setUint16(10, 0x8825, true);
  view.setUint16(12, 4, true);
  view.setUint32(18, 26, true);
  view.setUint16(26, 1, true);
  view.setUint16(28, 6, true); // synthetic altitude
  view.setUint16(30, 5, true);
  view.setUint32(32, 1, true);
  view.setUint32(36, 44, true);
  view.setUint32(44, 123, true);
  view.setUint32(48, 10, true);
  const row = readTiffExif(bytes)[1];
  assert.equal(row.group, 'GPS');
  assert.equal(row.name, 'Altitude');
  assert.equal(row.value, 12.3);
  view.setUint32(48, 0, true);
  assert.equal(readTiffExif(bytes)[1].value, 'Undefined (zero denominator)');
});
check('truncated container chunks', () => {
  for (const wrap of [jpeg, png, webp]) {
    const bytes = wrap(tiff());
    assert.throws(() => readImageExif(arrayBuffer(bytes.subarray(0, 20))), /length|Truncated/);
  }
});
check('empty TIFF directory and no EXIF', () => {
  const bytes = tiff(); new DataView(bytes.buffer).setUint32(4, 0, true);
  assert.deepEqual(readTiffExif(bytes), []);
  assert.deepEqual(readImageExif(arrayBuffer(Buffer.from([255, 216, 255, 217]))), []);
});
console.log(`${count} EXIF parser checks passed; these fixtures do not verify image decoding or browser UI.`);
