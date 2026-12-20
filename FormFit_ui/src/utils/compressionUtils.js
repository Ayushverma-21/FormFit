import {
  canvasToBlob,
  formatBytes,
  normalizeMimeType,
  renderImageToCanvas,
} from './imageUtils.js';

/**
 * Iteratively compress a rendered image to fit within [minBytes, maxBytes] (or <= targetBytes)
 * while maximizing visual quality and honestly reporting impossible targets.
 */
export async function compressToTargetRange({
  sourceImg,
  cropArea = null,
  rotation = 0,
  flipH = false,
  flipV = false,
  targetWidth = null,
  targetHeight = null,
  mimeType = 'image/jpeg',
  minBytes = 0,
  maxBytes = null,
  targetBytes = null,
  initialQuality = 0.92,
  backgroundColor = null,
  grayscale = false,
  brightness = 100,
  contrast = 100,
  saturation = 100,
  exposure = 0,
  warmth = 0,
  sharpness = 0,
  bwThreshold = null,
}) {
  for (const value of [minBytes, maxBytes, targetBytes]) {
    if (value !== null && (!Number.isSafeInteger(value) || value < 0)) {
      throw new Error('File-size targets must be finite, nonnegative whole bytes.');
    }
  }
  if (maxBytes === 0 || targetBytes === 0) throw new Error('Maximum file size must be greater than zero.');
  if (!Number.isFinite(initialQuality) || initialQuality <= 0 || initialQuality > 1) throw new Error('Quality must be between 1% and 100%.');
  if ((maxBytes ?? targetBytes) !== null && minBytes > (maxBytes ?? targetBytes)) {
    return { achievable: false, reason: 'Minimum file size cannot be greater than maximum file size.', suggestions: ['Lower the minimum or raise the maximum.'] };
  }
  const normMime = normalizeMimeType(mimeType);
  const effectiveBg =
    backgroundColor ?? (normMime === 'image/jpeg' ? '#FFFFFF' : null);

  const canvas = renderImageToCanvas(sourceImg, {
    cropArea,
    rotation,
    flipH,
    flipV,
    targetWidth,
    targetHeight,
    backgroundColor: effectiveBg,
    grayscale,
    brightness,
    contrast,
    saturation,
    exposure,
    warmth,
    sharpness,
    bwThreshold,
  });

  const outW = canvas.width;
  const outH = canvas.height;

  try {

  // No file-size constraint requested: encode once at requested quality
  const upperLimit = maxBytes && maxBytes > 0 ? maxBytes : targetBytes && targetBytes > 0 ? targetBytes : null;
  const lowerLimit = minBytes && minBytes > 0 ? minBytes : 0;

  if (!upperLimit && !lowerLimit) {
    const blob = await canvasToBlob(canvas, normMime, initialQuality);
    return {
      achievable: true,
      blob,
      width: outW,
      height: outH,
      mimeType: normMime,
      qualityUsed: normMime === 'image/png' ? 1 : initialQuality,
      actualBytes: blob.size,
      warnings: [],
    };
  }

  if (upperLimit && lowerLimit > upperLimit) {
    return {
      achievable: false,
      reason: 'Minimum file size cannot be greater than maximum file size.',
      suggestions: ['Set Minimum KB lower than Maximum KB.'],
    };
  }

  // PNG is lossless: quality parameter does not reduce PNG size in standard Canvas API
  if (normMime === 'image/png') {
    const pngBlob = await canvasToBlob(canvas, 'image/png', 1);
    const fitsUpper = !upperLimit || pngBlob.size <= upperLimit;
    const fitsLower = pngBlob.size >= lowerLimit;

    if (fitsUpper && fitsLower) {
      return {
        achievable: true,
        blob: pngBlob,
        width: outW,
        height: outH,
        mimeType: 'image/png',
        qualityUsed: 1,
        actualBytes: pngBlob.size,
        warnings: [],
      };
    }

    const suggestions = [];
    if (!fitsUpper) {
      suggestions.push('Switch output format to JPG or WebP (lossless PNG cannot be quality-compressed).');
      suggestions.push(`Reduce dimensions below ${outW}×${outH} px or increase max KB above ${formatBytes(pngBlob.size)}.`);
    }
    if (!fitsLower) {
      suggestions.push(`Increase dimensions above ${outW}×${outH} px to raise PNG byte size.`);
    }

    return {
      achievable: false,
      blob: pngBlob,
      width: outW,
      height: outH,
      mimeType: 'image/png',
      actualBytes: pngBlob.size,
      reason: !fitsUpper
        ? `Lossless PNG at ${outW}×${outH} px produces ${formatBytes(pngBlob.size)}, which exceeds the ${formatBytes(upperLimit)} limit.`
        : `PNG at ${outW}×${outH} px produces ${formatBytes(pngBlob.size)}, below the ${formatBytes(lowerLimit)} minimum.`,
      suggestions,
    };
  }

  // Lossy formats (JPEG / WebP): check bounds first
  const maxQBlob = await canvasToBlob(canvas, normMime, 1);
  const minQBlob = await canvasToBlob(canvas, normMime, 0.01);

  if (upperLimit && minQBlob.size > upperLimit) {
    return {
      achievable: false,
      blob: minQBlob,
      width: outW,
      height: outH,
      mimeType: normMime,
      qualityUsed: 0.01,
      actualBytes: minQBlob.size,
      reason: `At 1% quality, ${outW}×${outH} px in ${normMime.split('/')[1].toUpperCase()} is ${formatBytes(minQBlob.size)}, exceeding the ${formatBytes(upperLimit)} target.`,
      suggestions: [
        `Reduce pixel dimensions (currently ${outW}×${outH} px).`,
        'Switch to WebP for better compression efficiency, or raise the maximum KB limit.',
      ],
    };
  }

  if (lowerLimit && maxQBlob.size < lowerLimit) {
    return {
      achievable: false,
      blob: maxQBlob,
      width: outW,
      height: outH,
      mimeType: normMime,
      qualityUsed: 1,
      actualBytes: maxQBlob.size,
      reason: `At 100% quality, ${outW}×${outH} px produces only ${formatBytes(maxQBlob.size)}, which is below the ${formatBytes(lowerLimit)} minimum.`,
      suggestions: [
        'Increase pixel dimensions or DPI.',
        'Lower the minimum KB requirement, or choose PNG if transparency/lossless size is needed.',
      ],
    };
  }

  // Binary search for highest quality whose byte size <= upperLimit (and >= lowerLimit)
  let low = 0.01;
  let high = 1;
  let bestBlob = minQBlob;
  let bestQuality = 0.01;

  // If maxQBlob already fits inside [lowerLimit, upperLimit], prefer near-requested or max quality
  if ((!upperLimit || maxQBlob.size <= upperLimit) && maxQBlob.size >= lowerLimit) {
    const requestedBlob = await canvasToBlob(canvas, normMime, initialQuality);
    if ((!upperLimit || requestedBlob.size <= upperLimit) && requestedBlob.size >= lowerLimit) {
      return {
        achievable: true,
        blob: requestedBlob,
        width: outW,
        height: outH,
        mimeType: normMime,
        qualityUsed: initialQuality,
        actualBytes: requestedBlob.size,
        warnings: [],
      };
    }
    bestBlob = maxQBlob;
    bestQuality = 1;
  } else {
    for (let i = 0; i < 10; i += 1) {
      const mid = Number(((low + high) / 2).toFixed(3));
      const candidate = await canvasToBlob(canvas, normMime, mid);

      if (upperLimit && candidate.size > upperLimit) {
        high = mid;
      } else {
        bestBlob = candidate;
        bestQuality = mid;
        low = mid;
      }
    }
  }

  // Final strict validation on actual generated file
  const meetsUpper = !upperLimit || bestBlob.size <= upperLimit;
  const meetsLower = !lowerLimit || bestBlob.size >= lowerLimit;

  if (!meetsUpper || !meetsLower) {
    return {
      achievable: false,
      blob: bestBlob,
      width: outW,
      height: outH,
      mimeType: normMime,
      qualityUsed: bestQuality,
      actualBytes: bestBlob.size,
      reason: `Actual generated size (${formatBytes(bestBlob.size)}) fell outside the ${formatBytes(lowerLimit)}–${formatBytes(upperLimit || 0)} range.`,
      suggestions: [
        'Slightly widen the minimum/maximum KB range or adjust dimensions.',
      ],
    };
  }

  const warnings = [];
  if (bestQuality < 0.35) {
    warnings.push(
      `Low JPEG/WebP quality (${Math.round(bestQuality * 100)}%) was required to fit ${formatBytes(bestBlob.size)}. Consider slightly smaller dimensions for sharper output.`
    );
  }

  return {
    achievable: true,
    blob: bestBlob,
    width: outW,
    height: outH,
    mimeType: normMime,
    qualityUsed: bestQuality,
    actualBytes: bestBlob.size,
    warnings,
  };
  } finally {
    // Release the pixel buffer even when encoding fails or a target cannot fit.
    canvas.width = 1;
    canvas.height = 1;
  }
}

/**
 * Compress to a KB window that satisfies both counting conventions:
 * the result is >= minKb * 1024 bytes and <= maxKb * 1000 bytes, so it
 * passes whether a portal counts 1 KB as 1000 or 1024 bytes.
 * Optionally step dimensions down (10% at a time) when quality alone
 * cannot reach a tight limit; every attempt is byte-verified.
 */
export function exactKbByteRange(minKb = 0, maxKb = null) {
  const min = Number(minKb);
  const max = maxKb === null ? null : Number(maxKb);
  if (!Number.isFinite(min) || min < 0) throw new Error('Minimum KB must be zero or more.');
  if (max !== null && (!Number.isFinite(max) || max < 0.001)) throw new Error('Maximum KB must be greater than zero and allow at least one byte.');
  return {
    minBytes: Math.ceil(min * 1024),
    maxBytes: max === null ? null : Math.floor(max * 1000),
  };
}

export async function compressToExactKb({
  sourceImg,
  minKb = 0,
  maxKb = null,
  allowDimensionReduction = false,
  targetWidth = null,
  targetHeight = null,
  ...rest
}) {
  const { minBytes, maxBytes } = exactKbByteRange(minKb, maxKb);
  if (maxBytes !== null && minBytes > maxBytes) {
    return {
      achievable: false,
      reason: `The ${minKb} KB minimum (×1024) is above the ${maxKb} KB maximum (×1000); no file can satisfy both conventions.`,
      suggestions: ['Widen the KB window, for example set the minimum 2–3 KB below the maximum.'],
      reducedDimensions: false,
    };
  }

  const baseWidth = targetWidth || sourceImg.naturalWidth || sourceImg.width;
  const baseHeight = targetHeight || sourceImg.naturalHeight || sourceImg.height;

  let result = await compressToTargetRange({
    sourceImg, minBytes, maxBytes, targetWidth, targetHeight, ...rest,
  });
  if (result.achievable || !allowDimensionReduction) {
    return { ...result, reducedDimensions: false };
  }

  const lastResult = result;
  for (const scale of [0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3]) {
    const width = Math.max(1, Math.round(baseWidth * scale));
    const height = Math.max(1, Math.round(baseHeight * scale));
    result = await compressToTargetRange({
      sourceImg, minBytes, maxBytes, targetWidth: width, targetHeight: height, ...rest,
    });
    if (result.achievable) {
      return {
        ...result,
        reducedDimensions: true,
        warnings: [
          ...(result.warnings || []),
          `Dimensions were reduced to ${width}×${height} px because quality alone could not reach the target.`,
        ],
      };
    }
  }
  return { ...lastResult, reducedDimensions: false };
}
