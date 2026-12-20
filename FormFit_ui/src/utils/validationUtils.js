import { formatBytes, normalizeMimeType, ALLOWED_IMAGE_MIME_TYPES } from './imageUtils.js';

/**
 * Validate an actual generated output Blob and dimensions against explicit constraints.
 */
export function validateGeneratedOutput({
  blob,
  width,
  height,
  mimeType,
  minBytes = null,
  maxBytes = null,
  minWidth = null,
  maxWidth = null,
  minHeight = null,
  maxHeight = null,
  allowedFormats = null,
}) {
  const errors = [];
  if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) || width <= 0 || height <= 0) errors.push('Output dimensions are invalid.');

  if (!blob || blob.size <= 0) {
    errors.push('Generated file is empty.');
    return { valid: false, errors };
  }
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(blob.type) || (mimeType && normalizeMimeType(mimeType) !== blob.type)) {
    errors.push('Encoded output format does not match the requested format.');
  }

  if (minBytes !== null && minBytes !== undefined && blob.size < minBytes) {
    errors.push(
      `Output size (${formatBytes(blob.size)}) is smaller than minimum required (${formatBytes(minBytes)}).`
    );
  }
  if (maxBytes !== null && maxBytes !== undefined && blob.size > maxBytes) {
    errors.push(
      `Output size (${formatBytes(blob.size)}) exceeds maximum allowed (${formatBytes(maxBytes)}).`
    );
  }
  if (minWidth && width < minWidth) {
    errors.push(`Width (${width} px) is below minimum (${minWidth} px).`);
  }
  if (maxWidth && width > maxWidth) {
    errors.push(`Width (${width} px) exceeds maximum (${maxWidth} px).`);
  }
  if (minHeight && height < minHeight) {
    errors.push(`Height (${height} px) is below minimum (${minHeight} px).`);
  }
  if (maxHeight && height > maxHeight) {
    errors.push(`Height (${height} px) exceeds maximum (${maxHeight} px).`);
  }

  if (Array.isArray(allowedFormats) && allowedFormats.length > 0) {
    const normalizedAllowed = allowedFormats.map((f) => normalizeMimeType(f));
    const currentNorm = normalizeMimeType(blob.type);
    if (!normalizedAllowed.includes(currentNorm)) {
      errors.push(`Format ${currentNorm} is not in allowed formats (${allowedFormats.join(', ')}).`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
