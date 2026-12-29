import { readPhoto } from '../../utils/background';
import { corners, rectify } from './render';
export const maxPages = 10;
export const maxBytes = 36 * 1024 * 1024;
export function shrink(src, limit) {
  const canvas = document.createElement('canvas');
  const k = Math.min(1, limit / Math.max(src.width, src.height));
  canvas.width = Math.max(1, Math.round(src.width * k));
  canvas.height = Math.max(1, Math.round(src.height * k));
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(src, 0, 0, canvas.width, canvas.height);
  return canvas;
}
export function encode(canvas, type = 'image/jpeg', quality = 0.96) {
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob?.size ? resolve(blob) : reject(Error('encode'))), type, quality),
  );
}
export async function original(canvas, points) {
  try {
    const initial = points || corners(canvas);
    const source = await encode(canvas);
    const settings = { points: initial, turn: 0, mode: 'Color', contrast: 100, light: 0 };
    return { source, width: canvas.width, height: canvas.height, initial: settings, ...settings };
  } finally {
    canvas.width = 1;
  }
}
export async function fromFile(file) {
  const photo = await readPhoto(file);
  try {
    return await original(shrink(photo.img, 2048));
  } finally {
    URL.revokeObjectURL(photo.url);
  }
}
export async function decode(blob, limit) {
  const url = URL.createObjectURL(blob);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return shrink(image, limit);
  } finally {
    URL.revokeObjectURL(url);
  }
}
export async function render(page, limit, hi) {
  const canvas = await decode(page.source, limit);
  try {
    return rectify({ ...page, canvas }, hi);
  } finally {
    canvas.width = 1;
  }
}
export async function thumbnail(page, hi) {
  const canvas = await render(page, 240, hi);
  try {
    return await encode(canvas, 'image/jpeg', 0.84);
  } finally {
    canvas.width = 1;
  }
}
// Physical output should remain fixed when only JPEG quality changes.
function originalSize(page, pad) {
  const p = page.points.map(([x,y]) => [x*page.width,y*page.height]);
  const length = (i,j) => Math.hypot(p[i][0]-p[j][0],p[i][1]-p[j][1]);
  const dims = [Math.max(length(0,1),length(2,3)),Math.max(length(0,3),length(1,2))];
  if(page.turn%2) dims.reverse();
  return dims.map(n => Math.ceil(n)*0.75+pad*2);
}
export async function makePdf(pages, options, signal, progress, hi) {
  if (!pages.length || pages.length > maxPages) throw Error('pages');
  const { PDFDocument, PageSizes } = await import('pdf-lib');
  const pdf = await PDFDocument.create();
  const { quality, margin, size, orientation } = options;
  for (const [i, page] of pages.entries()) {
    signal.throwIfAborted();
    progress(i + 1);
    const canvas = await render(page, quality === 'high' ? 2048 : 1440, hi);
    try {
      const jpg = await encode(canvas, 'image/jpeg', quality === 'high' ? 0.96 : 0.86);
      signal.throwIfAborted();
      const photo = await pdf.embedJpg(await jpg.arrayBuffer());
      const pad = (margin * 72) / 25.4;
      // Original means one CSS pixel at 96 dpi, plus the requested margins.
      let [w, h] =
        size === 'original'
          ? originalSize(page,pad)
          : PageSizes[size];
      if (orientation !== 'auto' && (orientation === 'landscape') !== w > h) [w, h] = [h, w];
      const sheet = pdf.addPage([w, h]);
      const { width, height } = photo.scaleToFit(w - 2 * pad, h - 2 * pad);
      sheet.drawImage(photo, { width, height, x: (w - width) / 2, y: (h - height) / 2 });
    } finally {
      canvas.width = 1;
    }
  }
  signal.throwIfAborted();
  const bytes = await pdf.save();
  if (!bytes.length || pdf.getPageCount() !== pages.length) throw Error('empty');
  return new Blob([bytes], { type: 'application/pdf' });
}
