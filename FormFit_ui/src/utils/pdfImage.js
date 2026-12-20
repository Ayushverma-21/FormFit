import { inspectImageBlob } from './imageSafety.js';
import { readImageExif } from './exifReader.js';
import { canvasToBlob, loadImageFromFile, validateImageIdentity } from './imageUtils.js';

const papers = { a4: [595.28, 841.89], a5: [419.53, 595.28], letter: [612, 792] };
export const defaultLayout = { paper: 'a4', orientation: 'portrait', margin: 24, scale: 100 };

export function imagePlacement(w, h, options = {}) {
  const { paper, orientation, margin, scale } = { ...defaultLayout, ...options };
  const inset = Number(margin);
  const percent = Number(scale);
  if ((!Object.hasOwn(papers, paper) && paper !== 'original') ||
      !['portrait', 'landscape', 'auto'].includes(orientation) ||
      String(margin).trim() === '' || !Number.isFinite(inset) || inset < 0 || inset > 144 ||
      !Number.isFinite(percent) || percent < 1 || percent > 100) {
    throw new Error('Choose a valid layout, 0–144 pt margins and a scale of 1–100%.');
  }
  let [pageWidth, pageHeight] = papers[paper] || [w + 2 * inset, h + 2 * inset];
  if (paper !== 'original' && (orientation === 'landscape' || (orientation === 'auto' && w > h))) {
    [pageWidth, pageHeight] = [pageHeight, pageWidth];
  }
  const factor = Math.min((pageWidth - 2 * inset) / w, (pageHeight - 2 * inset) / h) * percent / 100;
  const width = w * factor, height = h * factor;
  return {
    pageSize: [pageWidth, pageHeight],
    placement: { x: (pageWidth - width) / 2, y: (pageHeight - height) / 2, width, height },
  };
}

export async function checkPdfImage(file) {
  const { mimeType } = await inspectImageBlob(file);
  if (!['image/jpeg','image/png'].includes(mimeType)) throw new Error('Choose a JPG, JPEG or PNG image.');
  validateImageIdentity(file, mimeType);
}

export async function preparePdfImage(file) {
  const loaded = await loadImageFromFile(file);
  const { mimeType, width, height, img, url } = loaded;
  try {
    if (!['image/jpeg','image/png'].includes(mimeType)) throw new Error('Choose a JPG, JPEG or PNG image.');
    const bytes = await file.arrayBuffer();
    if (mimeType === 'image/png') return { bytes, mimeType };
    // Browser decoding applies EXIF rotation and mirroring. Flatten those
    // files once and preserve the original encoded bytes for plain JPEGs.
    let flatten = true;
    try { flatten = readImageExif(bytes).length > 0; }
    catch { /* Strip unreadable metadata by encoding the decoded pixels. */ }
    if (!flatten) return { bytes, mimeType };
    const canvas = document.createElement('canvas');
    try {
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Image decoding is unavailable.');
      ctx.drawImage(img, 0, 0);
      const normalized = await canvasToBlob(canvas, mimeType, 0.97);
      return { bytes: await normalized.arrayBuffer(), mimeType };
    } finally {
      canvas.width = canvas.height = 1;
    }
  } finally {
    URL.revokeObjectURL(url);
  }
}
