import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import { preparePdfImage, imagePlacement } from './pdfImage.js';

export const MAX_PDF_BYTES = 50 * 1024 * 1024;
export const MAX_PDF_PAGES = 200;
export const MAX_PDF_RENDER_PAGES = 50;
export const PAGE_NUMBER_POSITIONS = ['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right'];
export const PDF_PROCESSING_WARNING = 'Rewriting a PDF invalidates digital signatures and may change forms, annotations, bookmarks or accessibility information. Keep your original. Optimization does not guarantee a smaller file and does not downsample images.';

export async function checkPdfInput(file) {
  if (!file || file.size < 1 || file.size > MAX_PDF_BYTES) throw new Error('Choose a nonempty PDF up to 50 MB.');
  if ((file.name && !/\.pdf$/i.test(file.name)) ||
      (file.type && !['application/pdf', 'application/octet-stream'].includes(file.type))) {
    throw new Error('Choose a PDF with a .pdf extension and matching file type.');
  }
  if (await file.slice(0,5).text() !== '%PDF-') throw new Error('The file is not a PDF.');
}

export async function openPdf(file) {
  await checkPdfInput(file);
  const bytes = new Uint8Array(await file.arrayBuffer());
  let document, count;
  try {
    document = await PDFDocument.load(bytes, { updateMetadata: false });
    // pdf-lib resolves the page tree lazily, after parsing the header.
    count = document.getPageCount();
  }
  catch { throw new Error('Cannot read this PDF. It may be encrypted or damaged.'); }
  if (count < 1 || count > MAX_PDF_PAGES) throw new Error('PDF must contain between 1 and 200 pages.');
  return document;
}

export function parsePageSelection(value, count) {
  if (!value.trim()) return Array.from({ length: count }, (_, i) => i);
  const pages = [];
  for (const part of value.split(',')) {
    const match = part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!match) throw new Error('Use page numbers or ranges, for example 1,3-5.');
    const start = Number(match[1]); const end = Number(match[2] || match[1]);
    if (start < 1 || end < start || end > count) throw new Error('Page selection is outside the document.');
    for (let page = start; page <= end; page++) {
      if (pages.includes(page - 1)) throw new Error('Do not select the same page twice.');
      pages.push(page - 1);
    }
  }
  return pages;
}

async function savePdf(document) {
  const bytes = await document.save({ useObjectStreams: true });
  if (bytes.length > MAX_PDF_BYTES) throw new Error('Output exceeds the 50 MB safety limit.');
  const output = new Blob([bytes], { type: 'application/pdf' });
  const verified = await openPdf(output);
  if (verified.getPageCount() !== document.getPageCount() ||
      verified.getPages().some(page => ![page.getWidth(), page.getHeight()].every(n => Number.isFinite(n) && n > 0))) {
    throw new Error('Could not verify output PDF pages.');
  }
  return output;
}

export async function mergePdfs(files, onProgress = () => {}, signal) {
  if (files.length < 2 || files.reduce((sum, file) => sum + file.size, 0) > MAX_PDF_BYTES) throw new Error('Select at least two PDFs totaling at most 50 MB.');
  const result = await PDFDocument.create();
  for (let i = 0; i < files.length; i++) {
    signal?.throwIfAborted();
    const source = await openPdf(files[i]);
    if (result.getPageCount() + source.getPageCount() > MAX_PDF_PAGES) throw new Error('Merged PDF exceeds 200 pages.');
    const pages = await result.copyPages(source, source.getPageIndices());
    pages.forEach(page => result.addPage(page));
    onProgress(Math.round((i + 1) / files.length * 100));
  }
  return savePdf(result);
}

export async function transformPdf(file, { selection = '', rotation = 0, optimize = false } = {}) {
  const source = await openPdf(file);
  if (![0,90,180,270].includes(rotation)) throw new Error('Rotation must be 0, 90, 180 or 270 degrees.');
  if (optimize) return savePdf(source);
  const indices = parsePageSelection(selection, source.getPageCount());
  const result = await PDFDocument.create();
  const pages = await result.copyPages(source, indices);
  pages.forEach(page => {
    page.setRotation(degrees((page.getRotation().angle + rotation) % 360));
    result.addPage(page);
  });
  return savePdf(result);
}

export async function removePdfPages(file, selection = '') {
  if (!String(selection).trim()) throw new Error('Enter the page numbers to remove, for example 2 or 3-4.');
  const source = await openPdf(file);
  const count = source.getPageCount();
  const removing = new Set(parsePageSelection(String(selection), count));
  const keep = Array.from({ length: count }, (_, index) => index).filter(index => !removing.has(index));
  if (!keep.length) throw new Error('Keep at least one page. To replace the whole document, create a new PDF instead.');
  const result = await PDFDocument.create();
  const pages = await result.copyPages(source, keep);
  pages.forEach(page => result.addPage(page));
  return savePdf(result);
}

export async function splitPdf(file, { every = 1, signal, onProgress = () => {} } = {}) {
  const source = await openPdf(file);
  const count = source.getPageCount();
  const size = Number(every);
  if (!Number.isInteger(size) || size < 1 || size > count) throw new Error(`Choose a whole-number page group between 1 and ${count}.`);
  const outputs = [];
  let total = 0;
  for (let start = 0; start < count; start += size) {
    signal?.throwIfAborted();
    const end = Math.min(start + size, count);
    const result = await PDFDocument.create();
    const indices = Array.from({ length: end - start }, (_, offset) => start + offset);
    const pages = await result.copyPages(source, indices);
    pages.forEach(page => result.addPage(page));
    const blob = await savePdf(result);
    onProgress(Math.round(end / count * 100));
    total += blob.size;
    if (total > 100 * 1024 * 1024) throw new Error('Split output exceeds 100 MB. Choose a larger page group.');
    outputs.push({
      name: `pages-${start + 1}-${end}.pdf`,
      blob,
      pageCount: indices.length,
      startPage: start + 1,
      endPage: end,
    });
  }
  return outputs;
}

export async function addPageNumbers(file, { position = 'bottom-center', startNumber = 1, format = 'n' } = {}) {
  if (!PAGE_NUMBER_POSITIONS.includes(position)) throw new Error('Choose a supported page-number position.');
  if (!Number.isInteger(Number(startNumber)) || Number(startNumber) < 1 || Number(startNumber) > 10000) throw new Error('Starting page number must be a whole number from 1 to 10,000.');
  if (!['n', 'n-of-total'].includes(format)) throw new Error('Choose a supported page-number format.');
  const source = await openPdf(file);
  const font = await source.embedFont(StandardFonts.Helvetica);
  const total = source.getPageCount();
  const margin = 24;
  const fontSize = 11;
  source.getPages().forEach((page, index) => {
    const value = Number(startNumber) + index;
    const label = format === 'n-of-total' ? `${value} / ${Number(startNumber) + total - 1}` : `${value}`;
    const width = font.widthOfTextAtSize(label, fontSize);
    const height = font.heightAtSize(fontSize);
    const pageWidth = page.getWidth();
    const pageHeight = page.getHeight();
    const x = position.endsWith('left') ? margin : position.endsWith('right') ? pageWidth - margin - width : (pageWidth - width) / 2;
    const y = position.startsWith('top') ? pageHeight - margin - height : margin;
    page.drawText(label, { x, y, size: fontSize, font, color: rgb(0.18, 0.22, 0.36), opacity: 0.9 });
  });
  return savePdf(source);
}

export async function addPdfWatermark(file, { text = '', opacity = 0.18, fontSize = 56, rotation = 45 } = {}) {
  const label = String(text).trim();
  if (!label || label.length > 60) throw new Error('Enter watermark text between 1 and 60 characters.');
  const alpha = Number(opacity);
  const size = Number(fontSize);
  const angle = Number(rotation);
  if (!Number.isFinite(alpha) || alpha < 0.05 || alpha > 0.6) throw new Error('Watermark opacity must be between 0.05 and 0.6.');
  if (!Number.isFinite(size) || size < 16 || size > 120) throw new Error('Watermark font size must be between 16 and 120.');
  if (!Number.isFinite(angle) || angle < -180 || angle > 180) throw new Error('Watermark angle must be between -180 and 180 degrees.');
  const source = await openPdf(file);
  const font = await source.embedFont(StandardFonts.HelveticaBold);
  const radians = angle * Math.PI / 180;
  source.getPages().forEach(page => {
    // Fit the rotated bounding box, including space for descenders.
    const w = font.widthOfTextAtSize(label, size);
    const h = size * 1.3;
    const cos = Math.abs(Math.cos(radians)), sin = Math.abs(Math.sin(radians));
    const fit = Math.min(1, 0.9 * page.getWidth() / (w * cos + h * sin),
      0.9 * page.getHeight() / (w * sin + h * cos));
    const textWidth = w * fit;
    const textHeight = size * fit * 0.65;
    // Offset the anchor so the rotated text sits near the centre of each page.
    const dx = (textWidth / 2) * Math.cos(radians) - (textHeight / 2) * Math.sin(radians);
    const dy = (textWidth / 2) * Math.sin(radians) + (textHeight / 2) * Math.cos(radians);
    page.drawText(label, {
      x: page.getWidth() / 2 - dx,
      y: page.getHeight() / 2 - dy,
      size: size * fit,
      font,
      color: rgb(0.16, 0.20, 0.42),
      opacity: alpha,
      rotate: degrees(angle),
    });
  });
  return savePdf(source);
}

export async function imagesToPdf(files, onProgress = () => {}, options = {}) {
  if (!files.length || files.length > 100 || files.reduce((sum, file) => sum + file.size, 0) > MAX_PDF_BYTES) {
    throw new Error('Select up to 100 images totaling at most 50 MB.');
  }
  const pdf = await PDFDocument.create();
  let total = 0;
  for (let i = 0; i < files.length; i++) {
    options.signal?.throwIfAborted();
    const { bytes, mimeType } = await preparePdfImage(files[i]);
    total += bytes.byteLength;
    if (total > MAX_PDF_BYTES) throw new Error('Prepared images exceed 50 MB. Try fewer images.');
    const image = mimeType === 'image/png' ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes);
    const { pageSize, placement } = imagePlacement(image.width, image.height, options);
    pdf.addPage(pageSize).drawImage(image, placement);
    await image.embed();
    onProgress(Math.round((i + 1) / files.length * 95));
  }
  options.signal?.throwIfAborted();
  const blob = await savePdf(pdf);
  onProgress(100);
  return blob;
}
