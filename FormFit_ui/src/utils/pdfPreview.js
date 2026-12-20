import { canvasToBlob } from './imageUtils.js';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { assertImageDimensions } from './imageSafety.js';
import { pageGif } from './pageGif.js';
import { checkPdfInput, MAX_PDF_PAGES, MAX_PDF_RENDER_PAGES, parsePageSelection } from './pdfUtils.js';

export async function loadPdfPreview(file) {
  await checkPdfInput(file);
  const pdfjs = await import('pdfjs-dist/build/pdf.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  const standardFontDataUrl = typeof location === 'undefined'
    ? 'node_modules/pdfjs-dist/standard_fonts/'
    : new URL('/pdf-standard-fonts/', location.origin).href;
  const task = pdfjs.getDocument({
    data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false, stopAtErrors: true,
    standardFontDataUrl, useSystemFonts: false,
  });
  try {
    const document = await task.promise;
    if (document.numPages > MAX_PDF_PAGES) throw new Error('PDF exceeds 200 pages.');
    return document;
  } catch {
    await task.destroy();
    throw new Error('Unable to preview this PDF. It may be encrypted or damaged.');
  }
}

export async function renderPdfThumbnail(document, number, canvas) {
  const page = await document.getPage(number);
  let scale;
  try {
    const viewport = page.getViewport({ scale: 1 });
    scale = Math.min(1, 480 / Math.max(viewport.width, viewport.height));
  } finally { page.cleanup(); }
  return renderPdfPage(document, number, canvas, scale);
}

export async function renderPdfPage(document, number, canvas, scale = 1) {
  if (!Number.isInteger(number) || number < 1 || number > document.numPages || !Number.isFinite(scale) || scale <= 0 || scale > 3) throw new Error('Invalid page or rendering scale.');
  const page = await document.getPage(number);
  try {
    const viewport = page.getViewport({ scale });
    const width = Math.ceil(viewport.width), height = Math.ceil(viewport.height);
    assertImageDimensions(width, height);
    canvas.width = width; canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas is unavailable.');
    await page.render({ canvasContext: context, viewport }).promise;
  } finally { page.cleanup(); }
}

export async function renderPdfPagesToImages(file, {
  format = 'image/jpeg', quality = 0.9, scale = 1.5, selection = '', signal, onProgress = () => {},
} = {}) {
  if (!['image/jpeg', 'image/png', 'image/gif'].includes(format)) throw new Error('Choose JPG, PNG or GIF output.');
  if (!Number.isFinite(Number(quality)) || Number(quality) <= 0 || Number(quality) > 1) throw new Error('Image quality must be between 0.01 and 1.');
  const baseName = String(file?.name || 'document').replace(/\.[^.]+$/, '').replace(/[<>:"|?*\u0000-\u001f]/g, '_').trim() || 'document';
  const document = await loadPdfPreview(file);
  try {
    const indices = parsePageSelection(String(selection || ''), document.numPages);
    if (indices.length > MAX_PDF_RENDER_PAGES) throw new Error(`Select at most ${MAX_PDF_RENDER_PAGES} pages per PDF-to-image run.`);
    const outputs = [];
    let totalBytes = 0;
    for (let index = 0; index < indices.length; index++) {
      signal?.throwIfAborted();
      const pageNumber = indices[index] + 1;
      const canvas = window.document.createElement('canvas');
      try {
        await renderPdfPage(document, pageNumber, canvas, scale);
        const blob = format === 'image/gif' ? pageGif(canvas) : await canvasToBlob(canvas, format, Number(quality));
        if (blob.type !== format) throw new Error('The browser could not encode this image format.');
        totalBytes += blob.size;
        if (totalBytes > 100 * 1024 * 1024) throw new Error('Output exceeds 100 MB. Select fewer pages.');
        outputs.push({
          name: `${baseName}-page-${pageNumber}.${format === 'image/jpeg' ? 'jpg' : format.slice(6)}`,
          blob,
          pageNumber,
        });
      } finally { canvas.width = 0; canvas.height = 0; }
      onProgress(Math.round((index + 1) / indices.length * 100));
    }
    return outputs;
  } finally { await document.destroy(); }
}
