import { MAX_IMAGE_BYTES } from './imageSafety.js';

// HEIC/HEIF decoding runs locally via heic2any (libheif compiled to JS/WebAssembly,
// lazy-loaded only on the HEIC tools). There is no maintained browser HEIC
// *encoder* suitable for bundling, so encoding to HEIC is offered as Coming Soon.
export const HEIC_BRANDS = ['heic', 'heix', 'hevc', 'mif1', 'msf1', 'heim', 'heis', 'hevm', 'hevs'];

export function heicBrandFromBytes(bytes) {
  const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  if (view.length < 12) return null;
  const text = (start, length) => String.fromCharCode(...view.subarray(start, start + length));
  if (text(4, 4) !== 'ftyp') return null;
  return text(8, 4).toLowerCase();
}

export function isHeicBrand(brand) {
  return HEIC_BRANDS.includes(String(brand || '').toLowerCase());
}

export async function fileIsHeic(file) {
  if (!file) return false;
  const type = (file.type || '').toLowerCase();
  if (type === 'image/heic' || type === 'image/heif' || type === 'image/heic-sequence' || type === 'image/heif-sequence') return true;
  if (/\.(heic|heif)$/i.test(file.name || '')) return true;
  try {
    const head = new Uint8Array(await file.slice(0, 16).arrayBuffer());
    return isHeicBrand(heicBrandFromBytes(head));
  } catch {
    return false;
  }
}

/**
 * Decode a HEIC/HEIF file to a PNG blob using heic2any. PNG is used as the
 * lossless intermediate; callers re-encode to JPG/PNG/WebP on Canvas and
 * verify the final bytes, so no quality is lost through a JPEG intermediate.
 */
export async function decodeHeicToPng(file) {
  if (!Number.isSafeInteger(file?.size) || file.size < 16 || file.size > MAX_IMAGE_BYTES) {
    throw new Error('Choose a nonempty HEIC/HEIF file up to 50 MB.');
  }
  const header = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  if (!isHeicBrand(heicBrandFromBytes(header))) {
    throw new Error('The file header does not match a supported HEIC/HEIF image.');
  }
  const { default: heic2any } = await import('heic2any');
  const result = await heic2any({ blob: file, toType: 'image/png' });
  const blob = Array.isArray(result) ? result[0] : result;
  if (!blob || typeof blob.arrayBuffer !== 'function') {
    throw new Error('HEIC decoding did not produce an image. The file may be corrupt or use an unsupported HEIF variant.');
  }
  return blob;
}
