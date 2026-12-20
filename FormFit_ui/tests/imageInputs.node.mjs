import assert from 'node:assert/strict';
import { readDimensions, readByteRange, quarterTurnDimensions } from '../src/utils/imageInputs.js';

assert.deepEqual(readDimensions('2.54', '5.08', 'cm', 300), { targetWidth: 300, targetHeight: 600 });
assert.deepEqual(readDimensions('1', '2', 'inch', 200), { targetWidth: 200, targetHeight: 400 });
for (const value of ['', ' ', '0', '-1', 'Infinity', 'abc']) assert.throws(() => readDimensions(value, '100'));
assert.throws(() => readDimensions('100', '100', 'px', Infinity));
assert.throws(() => readDimensions('12000', '12000'));
assert.deepEqual(readByteRange('0.01', '0.05', 'MB'), { minBytes: 10486, maxBytes: 52428 });
assert.deepEqual(readByteRange('', ''), { minBytes: 0, maxBytes: null });
for (const [min, max] of [['2', '1'], ['0', '0'], ['-1', '20'], ['0', 'Infinity'], ['abc', '20']]) assert.throws(() => readByteRange(min, max));
console.log('PASS dimension/unit and KB/MB validation, blank/invalid targets and memory limits');
for (const rotation of [90, 270, -90, 450]) assert.deepEqual(quarterTurnDimensions(160, 120, rotation), { width: 120, height: 160 });
for (const rotation of [0, 180, 360, -180]) assert.deepEqual(quarterTurnDimensions(160, 120, rotation), { width: 160, height: 120 });
for (const rotation of [45, NaN, Infinity]) assert.throws(() => quarterTurnDimensions(160, 120, rotation), /quarter turns/);
assert.throws(() => quarterTurnDimensions(0, 120, 90), /positive whole pixels/);
console.log('PASS crop dimensions across positive/negative quarter turns and invalid rotations');
