/**
 * Client-side image loading, unit conversion, Canvas transformation, and validation helpers.
 */

import { assertImageDimensions, inspectImageBlob } from './imageSafety.js';

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
];

// Input-only formats: browsers may decode AVIF/GIF (first frame), but Canvas
// re-encoding is verified against the requested output, so unsupported output
// requests fail honestly instead of silently changing format.
export const INPUT_ONLY_MIME_TYPES = ['image/avif', 'image/gif'];

export const MAX_CLIENT_IMAGE_BYTES = 50 * 1024 * 1024; // 50 MB memory safety guard

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(2)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function convertUnitToPixels(value, unit = 'px', dpi = 300) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return 0;
  const safeDpi = Number(dpi) > 0 ? Number(dpi) : 300;
  if (unit === 'inch') return Math.round(num * safeDpi);
  if (unit === 'cm') return Math.round((num / 2.54) * safeDpi);
  return Math.round(num);
}

export function convertPixelsToUnit(pixels, unit = 'px', dpi = 300) {
  const num = Number(pixels);
  if (!Number.isFinite(num) || num <= 0) return 0;
  const safeDpi = Number(dpi) > 0 ? Number(dpi) : 300;
  if (unit === 'inch') return Number((num / safeDpi).toFixed(2));
  if (unit === 'cm') return Number(((num / safeDpi) * 2.54).toFixed(2));
  return Math.round(num);
}

export function normalizeMimeType(format) {
  const lower = String(format || 'image/jpeg').toLowerCase();
  if (lower === 'jpg' || lower === 'jpeg' || lower === 'image/jpg' || lower === 'image/jpeg') {
    return 'image/jpeg';
  }
  if (lower === 'png' || lower === 'image/png') {
    return 'image/png';
  }
  if (lower === 'webp' || lower === 'image/webp') {
    return 'image/webp';
  }
  if (lower === 'avif' || lower === 'image/avif') {
    return 'image/avif';
  }
  if (lower === 'gif' || lower === 'image/gif') {
    return 'image/gif';
  }
  throw new Error('Unsupported output format. Choose JPG, PNG or WebP.');
}

export function extensionForMime(mimeType) {
  const norm = normalizeMimeType(mimeType);
  if (norm === 'image/png') return 'png';
  if (norm === 'image/webp') return 'webp';
  if (norm === 'image/avif') return 'avif';
  if (norm === 'image/gif') return 'gif';
  return 'jpg';
}

export function validateImageFile(file) {
  if (!file) {
    return { valid: false, error: 'No file was provided.' };
  }
  if (file.size === 0) {
    return { valid: false, error: 'The selected file is empty (0 bytes).' };
  }
  if (file.size > MAX_CLIENT_IMAGE_BYTES) {
    return {
      valid: false,
      error: `File exceeds the 50 MB browser safety limit (${formatBytes(file.size)}).`,
    };
  }
  const type = (file.type || '').toLowerCase();
  const name = (file.name || '').toLowerCase();
  const hasValidExt = /\.(jpe?g|png|webp|avif|gif)$/i.test(name);
  if ((type && !ALLOWED_IMAGE_MIME_TYPES.includes(type)) || (!type && !hasValidExt)) {
    return {
      valid: false,
      error: 'Unsupported file type. Please upload a valid JPG, PNG, WebP, AVIF, or GIF image.',
    };
  }
  return { valid: true };
}

export async function loadImageFromFile(file) {
  const validation = validateImageFile(file);
  if (!validation.valid) throw new Error(validation.error);
  const metadata = await inspectImageBlob(file);
  validateImageIdentity(file, metadata.mimeType);
  return decodeVerifiedImage(file, metadata);
}

export function validateImageIdentity(file, mime) {
  const suffix = file.name?.match(/\.(jpg|jpeg|png|webp|gif|avif)$/i)?.[1];
  if ((file.type && normalizeMimeType(file.type) !== mime) || (suffix && normalizeMimeType(suffix) !== mime)) {
    throw new Error('The image bytes do not match the declared file format.');
  }
}

function decodeVerifiedImage(file, metadata) {
  return new Promise((resolve, reject) => {
    let objectUrl;
    let img;
    const detach = () => { if (img) { img.onload = null; img.onerror = null; } };
    const fail = error => {
      detach();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      reject(error);
    };
    try {
      objectUrl = URL.createObjectURL(file);
      img = new Image();
      img.onload = () => {
        try {
          const width = img.naturalWidth, height = img.naturalHeight;
          assertImageDimensions(width, height);
          const matches = width === metadata.width && height === metadata.height;
          // JPEG EXIF orientation can swap axes during browser decoding.
          const orientedJpeg = metadata.mimeType === 'image/jpeg' && width === metadata.height && height === metadata.width;
          if (!matches && !orientedJpeg) throw new Error('Decoded image dimensions do not match its file header.');
          detach();
          resolve({ img, url: objectUrl, width, height, sizeBytes: file.size, mimeType: metadata.mimeType, name: file.name || 'image' });
        } catch (error) { fail(error); }
      };
      img.onerror = () => fail(new Error('Could not decode image file. The file may be corrupted or unsupported.'));
      img.src = objectUrl;
    } catch (error) { fail(error); }
  });
}

export function loadImageFromUrl(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image from URL.'));
    img.src = url;
  });
}

export function canvasToBlob(canvas, mimeType = 'image/jpeg', quality = 0.92) {
  const normMime = normalizeMimeType(mimeType);
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      async (blob) => {
        if (!blob) {
          reject(new Error('Failed to encode image from canvas.'));
          return;
        }
        try {
          const metadata = await inspectImageBlob(blob);
          if (blob.type !== normMime || metadata.mimeType !== normMime) {
            throw new Error('This browser cannot encode the requested format. Choose another format.');
          }
          if (metadata.width !== canvas.width || metadata.height !== canvas.height) {
            throw new Error('Encoded image dimensions differ from the requested dimensions.');
          }
          // Decode the encoded result as well: header checks alone do not prove a valid file.
          const decoded = await loadImageFromFile(new File([blob], `output.${extensionForMime(normMime)}`, { type: normMime }));
          try {
            if (decoded.width !== canvas.width || decoded.height !== canvas.height) {
              throw new Error('Decoded output dimensions do not match the requested dimensions.');
            }
          } finally {
            URL.revokeObjectURL(decoded.url);
          }
          resolve(blob);
        } catch (error) { reject(error); }
      },
      normMime,
      normMime === 'image/png' ? undefined : Math.min(1, Math.max(0.01, quality))
    );
  });
}

/**
 * Render source image with optional crop, rotation, flip, target dimensions, background fill, and filters.
 */
export function renderImageToCanvas(
  sourceImg,
  {
    cropArea = null,
    rotation = 0,
    flipH = false,
    flipV = false,
    targetWidth = null,
    targetHeight = null,
    backgroundColor = null,
    grayscale = false,
    brightness = 100,
    contrast = 100,
    saturation = 100,
    exposure = 0,
    warmth = 0,
    sharpness = 0,
    bwThreshold = null,
  } = {}
) {
  for (const [name, value] of Object.entries({ brightness, contrast, saturation, exposure, warmth, sharpness })) {
    if (!Number.isFinite(value)) throw new Error(`Invalid ${name} adjustment.`);
  }
  if (saturation < 0 || saturation > 200 || exposure < -3 || exposure > 3 || warmth < -100 || warmth > 100 || sharpness < 0 || sharpness > 100) {
    throw new Error('Adjustment is out of range (saturation 0–200%, exposure −3…+3 EV, warmth −100…100, sharpness 0–100%).');
  }
  const srcW = sourceImg.naturalWidth || sourceImg.width;
  const srcH = sourceImg.naturalHeight || sourceImg.height;
  assertImageDimensions(srcW, srcH);

  // Step 1: Extract crop (or full source) onto intermediate canvas with rotation/flip
  const sx = cropArea ? Math.max(0, Math.round(cropArea.x)) : 0;
  const sy = cropArea ? Math.max(0, Math.round(cropArea.y)) : 0;
  const sw = cropArea ? Math.max(1, Math.round(cropArea.width)) : srcW;
  const sh = cropArea ? Math.max(1, Math.round(cropArea.height)) : srcH;
  if (cropArea && (!Object.values(cropArea).every(Number.isFinite) || cropArea.x < 0 || cropArea.y < 0 || cropArea.width <= 0 || cropArea.height <= 0 || sx + sw > srcW || sy + sh > srcH)) {
    throw new Error('Crop must stay inside the source image.');
  }

  const rad = (rotation * Math.PI) / 180;
  const cos = Math.abs(Math.cos(rad));
  const sin = Math.abs(Math.sin(rad));
  const rotatedW = Math.max(1, Math.round(sw * cos + sh * sin));
  const rotatedH = Math.max(1, Math.round(sw * sin + sh * cos));
  assertImageDimensions(rotatedW, rotatedH);
  if (targetWidth !== null) assertImageDimensions(targetWidth, targetHeight ?? rotatedH);
  if (targetHeight !== null) assertImageDimensions(targetWidth ?? rotatedW, targetHeight);

  const tempCanvas = document.createElement('canvas');
  let outCanvas;
  let completed = false;
  try {
    tempCanvas.width = rotatedW;
    tempCanvas.height = rotatedH;
    const tCtx = tempCanvas.getContext('2d');
    if (!tCtx) {
      throw new Error('Canvas 2D context is unavailable in this browser.');
    }

    tCtx.translate(rotatedW / 2, rotatedH / 2);
    tCtx.rotate(rad);
    tCtx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    tCtx.drawImage(sourceImg, sx, sy, sw, sh, -sw / 2, -sh / 2, sw, sh);

    // Step 2: Scale to final target dimensions on output canvas
    const outW = targetWidth && targetWidth > 0 ? Math.round(targetWidth) : rotatedW;
    const outH = targetHeight && targetHeight > 0 ? Math.round(targetHeight) : rotatedH;

    if (outW > 12000 || outH > 12000) {
      throw new Error('Requested pixel dimensions exceed the 12,000 px browser safety limit.');
    }

    outCanvas = document.createElement('canvas');
    outCanvas.width = outW;
    outCanvas.height = outH;
    const outCtx = outCanvas.getContext('2d');
    if (!outCtx) {
      throw new Error('Canvas 2D context is unavailable in this browser.');
    }

    if (backgroundColor) {
      outCtx.fillStyle = backgroundColor;
      outCtx.fillRect(0, 0, outW, outH);
    }

    const anyAdjust = grayscale || brightness !== 100 || contrast !== 100 || saturation !== 100
      || exposure !== 0 || warmth !== 0 || sharpness !== 0 || bwThreshold !== null;
    // Saturation/exposure/warmth/sharpness and thresholding always use pixels;
    // brightness/contrast/grayscale alone may use the faster CSS filter path.
    const usePixelAdjust = anyAdjust && (bwThreshold !== null || saturation !== 100 || exposure !== 0
      || warmth !== 0 || sharpness !== 0 || !('filter' in outCtx));

    if (anyAdjust && !usePixelAdjust) {
      const filterParts = [];
      if (grayscale) filterParts.push('grayscale(100%)');
      if (brightness !== 100) filterParts.push(`brightness(${brightness}%)`);
      if (contrast !== 100) filterParts.push(`contrast(${contrast}%)`);
      if (filterParts.length) outCtx.filter = filterParts.join(' ');
    }

    // Avoid resampling unchanged pixels (particularly thin signature strokes).
    outCtx.imageSmoothingEnabled = outW !== rotatedW || outH !== rotatedH;
    outCtx.imageSmoothingQuality = 'high';
    outCtx.drawImage(tempCanvas, 0, 0, rotatedW, rotatedH, 0, 0, outW, outH);
    if ('filter' in outCtx) {
      outCtx.filter = 'none';
    }

    if (usePixelAdjust) {
      const imgData = outCtx.getImageData(0, 0, outW, outH);
      const data = imgData.data;
      const brightFactor = brightness / 100;
      const contrastFactor = contrast / 100;
      const exposureFactor = Math.pow(2, exposure);
      const saturationFactor = saturation / 100;
      const warmShift = warmth / 400;

      for (let i = 0; i < data.length; i += 4) {
        let r = data[i];
        let g = data[i + 1];
        let b = data[i + 2];

        r = ((r - 128) * contrastFactor + 128) * brightFactor * exposureFactor;
        g = ((g - 128) * contrastFactor + 128) * brightFactor * exposureFactor;
        b = ((b - 128) * contrastFactor + 128) * brightFactor * exposureFactor;

        if (warmth !== 0) {
          r *= 1 + warmShift;
          b *= 1 - warmShift;
        }

        if (grayscale || saturation !== 100) {
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          if (grayscale) {
            r = g = b = lum;
          } else {
            r = lum + (r - lum) * saturationFactor;
            g = lum + (g - lum) * saturationFactor;
            b = lum + (b - lum) * saturationFactor;
          }
        }

        if (bwThreshold !== null) {
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          const val = lum >= bwThreshold ? 255 : 0;
          r = g = b = val;
        }

        data[i] = Math.min(255, Math.max(0, r));
        data[i + 1] = Math.min(255, Math.max(0, g));
        data[i + 2] = Math.min(255, Math.max(0, b));
      }

      if (sharpness > 0) {
        const source = new Uint8ClampedArray(data);
        const strength = (sharpness / 100) * 0.6;
        const center = 1 + 4 * strength;
        for (let y = 0; y < outH; y += 1) {
          for (let x = 0; x < outW; x += 1) {
            const idx = (y * outW + x) * 4;
            const up = ((y > 0 ? y - 1 : y) * outW + x) * 4;
            const down = ((y < outH - 1 ? y + 1 : y) * outW + x) * 4;
            const left = (y * outW + (x > 0 ? x - 1 : x)) * 4;
            const right = (y * outW + (x < outW - 1 ? x + 1 : x)) * 4;
            for (let c = 0; c < 3; c += 1) {
              const value = center * source[idx + c]
                - strength * (source[up + c] + source[down + c] + source[left + c] + source[right + c]);
              data[idx + c] = Math.min(255, Math.max(0, value));
            }
          }
        }
      }
      outCtx.putImageData(imgData, 0, 0);
    }

    completed = true;
    return outCanvas;
  } finally {
    tempCanvas.width = 1;
    tempCanvas.height = 1;
    if (outCanvas && !completed) {
      outCanvas.width = 1;
      outCanvas.height = 1;
    }
  }
}

/**
 * Trim excess white/near-white margins around a signature while preserving all ink strokes.
 */
export function detectSignatureBoundingBox(sourceImg, whiteThreshold = 240, padding = 12) {
  const w = sourceImg.naturalWidth || sourceImg.width;
  const h = sourceImg.naturalHeight || sourceImg.height;
  assertImageDimensions(w, h);
  const canvas = document.createElement('canvas');
  try {
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context is unavailable in this browser.');
    ctx.drawImage(sourceImg, 0, 0);
    const { data } = ctx.getImageData(0, 0, w, h);

    let minX = w;
    let minY = h;
    let maxX = -1;
    let maxY = -1;

    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        const idx = (y * w + x) * 4;
        const a = data[idx + 3];
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const isInk = a > 20 && (r < whiteThreshold || g < whiteThreshold || b < whiteThreshold);
        if (isInk) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
        }
      }
    }

    if (maxX < minX || maxY < minY) {
      return { x: 0, y: 0, width: w, height: h };
    }

    const x = Math.max(0, minX - padding);
    const y = Math.max(0, minY - padding);
    const cropW = Math.min(w - x, maxX - minX + 1 + padding * 2);
    const cropH = Math.min(h - y, maxY - minY + 1 + padding * 2);
    return { x, y, width: cropW, height: cropH };
  } finally {
    canvas.width = 1;
    canvas.height = 1;
  }
}

const recentDownloads = new WeakSet();

export function downloadBlob(blob, filename) {
  if (!blob?.size) throw new Error('The generated file is empty.');
  if (recentDownloads.has(blob)) return;
  // Offer WebP as a file attachment without changing the image used for previews.
  const attachment = blob.type === 'image/webp'
    ? blob.slice(0, blob.size, 'application/octet-stream')
    : blob;
  const url = URL.createObjectURL(attachment);
  recentDownloads.add(blob);
  let anchor;
  try {
    anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
  } catch (error) {
    recentDownloads.delete(blob);
    throw error;
  } finally {
    try { anchor?.remove(); }
    finally {
      setTimeout(() => {
        URL.revokeObjectURL(url);
        recentDownloads.delete(blob);
      }, 1000);
    }
  }
}
