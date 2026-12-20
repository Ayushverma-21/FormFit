import { test } from 'node:test';
import assert from 'node:assert/strict';
import { exactKbByteRange } from '../src/utils/compressionUtils.js';
import { readByteRange, readDimensions } from '../src/utils/imageInputs.js';

test('TC-RES-002 fractional pixels must not silently become a different size', () => {
  assert.throws(() => readDimensions(600.4, 400), /whole/);
  for (const dpi of [72,150,300,600]) {
    for (const [unit, value] of [['cm',2.54],['inch',1]]) {
      assert.deepEqual(readDimensions(value, 2 * value, unit, dpi), {targetWidth:dpi,targetHeight:2*dpi});
    }
  }
});
test('TC-CMP-001 round minimum up and maximum down', () => {
  assert.deepEqual(readByteRange('1.001','2.999'), {minBytes:1026,maxBytes:3070});
  assert.throws(() => readByteRange('1.001','1.001'));
});
test('TC-CMP-002 allow an omitted maximum and enforce inclusive minimum', () => {
  assert.deepEqual(exactKbByteRange(1.001), {minBytes:1026,maxBytes:null});
  assert.throws(() => exactKbByteRange(0,0.0001));
});
