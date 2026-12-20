import assert from 'node:assert/strict';
import { planExamImage, describeDimensionRange } from '../src/utils/examPlan.js';
const source = { width: 800, height: 600 };
const rule = { dimension_unit: 'px', allowed_formats: ['pdf', 'png'], max_file_size_bytes: 50000 };
assert.equal(planExamImage(rule, source).mimeType, 'image/png');
assert.equal(planExamImage(rule, source).targetWidth, 800);
assert.deepEqual(planExamImage({ ...rule, max_width: 400 }, source).bounds, { minWidth: null, maxWidth: 400, minHeight: null, maxHeight: null });
assert.equal(planExamImage({ ...rule, max_width: 400 }, source).targetHeight, 300);
assert.throws(() => planExamImage({ ...rule, dimension_unit: 'cm', max_width: 3 }, source), /without DPI/);
assert.throws(() => planExamImage({ ...rule, allowed_formats: ['pdf'] }, source), /supported image format/);
assert.throws(() => planExamImage({ ...rule, allowed_formats: [] }, source), /supported image format/);
assert.throws(() => planExamImage({ ...rule, max_width: Infinity }, source), /invalid dimensions/);
assert.throws(() => planExamImage({ ...rule, min_width: 500, max_width: 400 }, source), /invalid dimension range/);
assert.throws(() => planExamImage({ ...rule, dimension_unit: 'inch', dpi: 200, min_width: 1.002, max_width: 1.001 }, source), /invalid dimension range/);
assert.throws(() => planExamImage({ ...rule, min_file_size_bytes: 100000 }, source), /invalid file-size/);
assert.equal(planExamImage({ ...rule, dimension_unit: 'inch', max_width: 1, max_height: 2, dpi: 200 }, source).targetHeight, 150);
assert.throws(() => planExamImage({ ...rule, allowed_formats: 'jpg' }, source), /supported image format/);
assert.throws(() => planExamImage({ ...rule, max_width: 0.1 }, source), /whole pixels/);
assert.throws(() => planExamImage({ ...rule, dimension_unit: 'cm', max_width: 0.001, dpi: 200 }, source), /whole pixels/);
assert.throws(() => planExamImage(rule, { width: 0, height: 600 }), /positive whole pixels/);
assert.throws(() => planExamImage(rule, { width: 6000, height: 6000 }), /safety limit/);
assert.throws(() => planExamImage({ ...rule, min_width: 400, max_width: 400, min_height: 500, max_height: 500 }, source), /Crop the image/);
for (const [limits, expected] of [
  [{ max_width: 1600, max_height: 1200 }, [800, 600]],
  [{ min_width: 400, min_height: 300 }, [800, 600]],
  [{ max_width: 400, max_height: 400 }, [400, 300]],
  [{ max_height: 150 }, [200, 150]],
  [{ min_width: 1600, min_height: 600 }, [1600, 1200]],
  [{ min_width: 400, max_width: 400, min_height: 300, max_height: 300 }, [400, 300]],
]) {
  const plan = planExamImage({ ...rule, ...limits }, source);
  assert.deepEqual([plan.targetWidth, plan.targetHeight], expected);
  assert.equal(plan.targetWidth / plan.targetHeight, source.width / source.height);
}
// Whole-pixel rounding may change the ratio by at most half a pixel per axis.
const rounded = planExamImage({ ...rule, max_width: 333 }, source);
assert.deepEqual([rounded.targetWidth, rounded.targetHeight], [333, 250]);
assert.equal(describeDimensionRange(null, null, 'px'), 'Not specified');
assert.equal(describeDimensionRange(null, 400, 'px'), 'Up to 400 px');
assert.equal(describeDimensionRange(200, null, 'px'), 'At least 200 px');
assert.equal(describeDimensionRange(200, 400, 'px'), '200 to 400 px');
assert.equal(describeDimensionRange(2, 2, 'cm'), '2 cm');
console.log('PASS exam plan: explicit DPI/format, valid source and pixel bounds, byte bounds, proportional scaling, no unnecessary resizing and crop-required rejection');
