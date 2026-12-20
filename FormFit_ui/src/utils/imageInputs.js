import { assertImageDimensions } from './imageSafety.js';
import { convertUnitToPixels } from './imageUtils.js';

export function quarterTurnDimensions(width, height, rotation = 0) {
  assertImageDimensions(width, height);
  if (!Number.isFinite(rotation) || rotation % 90 !== 0) throw new Error('Rotation must use quarter turns.');
  return rotation % 180 === 0 ? { width, height } : { width: height, height: width };
}

export function readDimensions(width, height, unit = 'px', dpi = 300) {
  if (!['px', 'cm', 'inch'].includes(unit)) throw new Error('Choose pixels, centimeters or inches.');
  if (!Number.isFinite(Number(dpi)) || Number(dpi) <= 0 || Number(dpi) > 2400) {
    throw new Error('DPI must be greater than zero and at most 2400.');
  }
  if ([width, height].some(value => String(value).trim() === '' || !Number.isFinite(Number(value)) || Number(value) <= 0)) {
    throw new Error('Enter a positive width and height.');
  }
  if (unit === 'px' && ![width, height].every(value => Number.isInteger(Number(value)))) {
    throw new Error('Enter whole pixels for width and height.');
  }
  const targetWidth = convertUnitToPixels(width, unit, dpi);
  const targetHeight = convertUnitToPixels(height, unit, dpi);
  assertImageDimensions(targetWidth, targetHeight);
  return { targetWidth, targetHeight };
}

export function readByteRange(minimum, maximum, unit = 'KB') {
  if (!['KB', 'MB'].includes(unit)) throw new Error('Choose KB or MB.');
  const multiplier = unit === 'MB' ? 1024 * 1024 : 1024;
  const parse = (value, fallback, round) => {
    if (String(value).trim() === '') return fallback;
    const bytes = round(Number(value) * multiplier);
    if (!Number.isFinite(Number(value)) || Number(value) < 0 || !Number.isSafeInteger(bytes)) {
      throw new Error('File sizes must be finite, nonnegative numbers.');
    }
    return bytes;
  };
  const minBytes = parse(minimum, 0, Math.ceil), maxBytes = parse(maximum, null, Math.floor);
  if (maxBytes !== null && (maxBytes <= 0 || minBytes > maxBytes)) {
    throw new Error('Maximum file size must be positive and at least the minimum.');
  }
  return { minBytes, maxBytes };
}
