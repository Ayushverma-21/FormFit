import { assertImageDimensions } from './imageSafety.js';
import { normalizeMimeType, convertUnitToPixels } from './imageUtils.js';

export function planExamImage(requirement, source) {
  assertImageDimensions(source.width, source.height);
  const unit = requirement.dimension_unit;
  if (!['px', 'cm', 'inch'].includes(unit)) throw new Error('The preset has an unsupported dimension unit.');
  const hasDimensions = ['min_width', 'max_width', 'min_height', 'max_height'].some(key => requirement[key] != null);
  const dpi = requirement.dpi;
  if (unit !== 'px' && hasDimensions && (!Number.isFinite(dpi) || dpi <= 0)) {
    throw new Error('This preset specifies physical dimensions without DPI. Check the official notice; FormFit will not assume a DPI.');
  }
  for (const [min, max] of [['min_width', 'max_width'], ['min_height', 'max_height']]) {
    if (requirement[min] != null && requirement[max] != null && requirement[min] > requirement[max]) {
      throw new Error('The preset contains an invalid dimension range.');
    }
  }
  const formatList = (Array.isArray(requirement.allowed_formats) ? requirement.allowed_formats : []).filter(format => ['jpg', 'jpeg', 'png', 'webp'].includes(format));
  if (!formatList.length) throw new Error('This requirement does not allow a supported image format. Use the relevant document tool.');
  const pixels = key => {
    const value = requirement[key];
    if (value == null) return null;
    if (!Number.isFinite(value) || value <= 0) throw new Error('The preset contains invalid dimensions.');
    const result = convertUnitToPixels(value, unit, dpi);
    if (!Number.isSafeInteger(result) || result < 1) throw new Error('The preset contains invalid dimensions after conversion to whole pixels.');
    return result;
  };
  const bounds = { minWidth: pixels('min_width'), maxWidth: pixels('max_width'), minHeight: pixels('min_height'), maxHeight: pixels('max_height') };
  const minBytes = requirement.min_file_size_bytes ?? 0, maxBytes = requirement.max_file_size_bytes;
  if (!Number.isSafeInteger(minBytes) || minBytes < 0 || !Number.isSafeInteger(maxBytes) || maxBytes <= 0 || minBytes > maxBytes) throw new Error('The preset contains an invalid file-size range.');
  if ((bounds.minWidth && bounds.maxWidth && bounds.minWidth > bounds.maxWidth) || (bounds.minHeight && bounds.maxHeight && bounds.minHeight > bounds.maxHeight)) throw new Error('The preset contains an invalid dimension range.');

  // A single scale preserves faces and signatures. Keep original dimensions when
  // already within the limits; never stretch each axis or silently crop content.
  const minimumScale = Math.max(
    (bounds.minWidth ?? 1) / source.width,
    (bounds.minHeight ?? 1) / source.height,
  );
  const maximumScale = Math.min(
    bounds.maxWidth === null ? Infinity : bounds.maxWidth / source.width,
    bounds.maxHeight === null ? Infinity : bounds.maxHeight / source.height,
  );
  if (minimumScale > maximumScale) {
    throw new Error('These dimensions require a different aspect ratio. Crop the image to the required proportions, review the crop, then upload it again. FormFit will not stretch the image.');
  }
  const scale = Math.min(maximumScale, Math.max(1, minimumScale));
  const targetWidth = Math.round(source.width * scale);
  const targetHeight = Math.round(source.height * scale);
  assertImageDimensions(targetWidth, targetHeight);
  return { targetWidth, targetHeight, mimeType: normalizeMimeType(formatList[0]), minBytes, maxBytes, bounds, formatList };
}

export function describeDimensionRange(minimum, maximum, unit) {
  if (minimum == null && maximum == null) return 'Not specified';
  if (minimum === maximum) return `${minimum} ${unit}`;
  if (minimum == null) return `Up to ${maximum} ${unit}`;
  if (maximum == null) return `At least ${minimum} ${unit}`;
  return `${minimum} to ${maximum} ${unit}`;
}
