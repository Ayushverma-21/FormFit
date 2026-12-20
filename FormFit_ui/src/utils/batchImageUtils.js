import { canvasToBlob, extensionForMime, loadImageFromFile, renderImageToCanvas } from './imageUtils.js';
import { decodeHeicToPng, fileIsHeic } from './heicUtils.js';

/**
 * Decode any supported input (JPG/PNG/WebP/AVIF/GIF, plus HEIC/HEIF via a
 * local lossless PNG intermediate) and hand the loaded image to `callback`.
 * The temporary object URL is always revoked afterwards.
 */
export async function withDecodedImage(file, callback) {
  let working = file;
  if (await fileIsHeic(file)) {
    const png = await decodeHeicToPng(file);
    working = new File([png], `${String(file.name || 'image').replace(/\.[^.]+$/, '')}.png`, { type: 'image/png' });
  }
  const loaded = await loadImageFromFile(working);
  try {
    return await callback(loaded);
  } finally {
    URL.revokeObjectURL(loaded.url);
  }
}

export function outputNameFor(file, targetMime) {
  const stem = String(file?.name || 'image').replace(/\.[^.]+$/, '').trim() || 'image';
  return `${stem}.${extensionForMime(targetMime)}`;
}

/**
 * Convert one file to the target format and verify the encoded bytes
 * (canvasToBlob re-inspects and re-decodes before resolving).
 */
export async function convertImageFile(file, {
  targetMime = 'image/jpeg',
  quality = 0.88,
  backgroundColor = '#FFFFFF',
  renderOptions = {},
} = {}) {
  return withDecodedImage(file, async (loaded) => {
    let canvas;
    try {
      canvas = renderImageToCanvas(loaded.img, {
        backgroundColor: targetMime === 'image/jpeg' ? backgroundColor : (renderOptions.backgroundColor ?? null),
        ...renderOptions,
        ...(targetMime === 'image/jpeg' && backgroundColor ? { backgroundColor } : {}),
      });
      const blob = await canvasToBlob(canvas, targetMime, quality);
      return {
        blob,
        name: outputNameFor(file, targetMime),
        width: canvas.width,
        height: canvas.height,
        sourceName: loaded.name,
        sourceBytes: loaded.sizeBytes,
      };
    } finally {
      if (canvas) canvas.width = canvas.height = 1;
    }
  });
}
