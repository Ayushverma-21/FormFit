import { assertImageDimensions } from './imageSafety.js';
import { canvasToBlob, renderImageToCanvas } from './imageUtils.js';

const PAPER_MM = { a4: [210, 297], a5: [148, 210], '4x6': [101.6, 152.4] };

export function photoSheetLayout({ widthMm, heightMm, dpi = 300, paper = 'a4', copies = 6, marginMm = 5, gapMm = 3 }) {
  for (const value of [widthMm, heightMm, dpi, copies, marginMm, gapMm]) {
    if (!Number.isFinite(value)) throw new Error('Sheet settings must be finite numbers.');
  }
  if (widthMm <= 0 || heightMm <= 0 || dpi < 72 || dpi > 600 || !Number.isInteger(copies) || copies < 1 || copies > 100 || marginMm < 0 || gapMm < 0 || !Object.hasOwn(PAPER_MM, paper)) {
    throw new Error('Choose positive dimensions, 72–600 DPI, A4, A5 or 4×6 paper and 1–100 copies.');
  }
  const px = mm => Math.round(mm / 25.4 * dpi);
  const [paperWidthMm, paperHeightMm] = PAPER_MM[paper];
  const width = px(paperWidthMm), height = px(paperHeightMm);
  const photoWidth = px(widthMm), photoHeight = px(heightMm);
  assertImageDimensions(width, height);
  assertImageDimensions(photoWidth, photoHeight);
  const margin = px(marginMm), gap = px(gapMm);
  const columns = Math.floor((width - 2 * margin + gap) / (photoWidth + gap));
  const rows = Math.floor((height - 2 * margin + gap) / (photoHeight + gap));
  if (columns < 1 || rows < 1 || copies > columns * rows) {
    throw new Error(`The requested photos do not fit. This layout holds ${Math.max(0, columns) * Math.max(0, rows)} copies. Reduce the count or photo dimensions.`);
  }
  const positions = Array.from({ length: copies }, (_, index) => ({
    x: margin + (index % columns) * (photoWidth + gap),
    y: margin + Math.floor(index / columns) * (photoHeight + gap),
  }));
  return { width, height, photoWidth, photoHeight, positions, paperWidthMm, paperHeightMm };
}

export async function createPhotoSheet(sourceImg, options) {
  const layout = photoSheetLayout(options);
  const crop = options.cropArea;
  const sourceRatio = (crop?.width || sourceImg.naturalWidth || sourceImg.width) / (crop?.height || sourceImg.naturalHeight || sourceImg.height);
  if (Math.abs(sourceRatio / (layout.photoWidth / layout.photoHeight) - 1) > 0.02) {
    throw new Error('Crop the photograph to the selected aspect ratio before generating the sheet.');
  }
  const photo = renderImageToCanvas(sourceImg, {
    cropArea: crop || null, targetWidth: layout.photoWidth, targetHeight: layout.photoHeight,
    backgroundColor: '#ffffff',
  });
  const sheet = document.createElement('canvas');
  try {
    const individual = await canvasToBlob(photo, 'image/jpeg', 0.95);
    sheet.width = layout.width; sheet.height = layout.height;
    const context = sheet.getContext('2d');
    if (!context) throw new Error('Canvas is unavailable.');
    context.fillStyle = '#ffffff'; context.fillRect(0, 0, sheet.width, sheet.height);
    for (const { x, y } of layout.positions) context.drawImage(photo, x, y);
    const jpg = await canvasToBlob(sheet, 'image/jpeg', 0.95);
    // PDF dimensions carry the physical paper size independently of JPEG metadata.
    const { PDFDocument } = await import('pdf-lib');
    const pdf = await PDFDocument.create();
    const points = mm => mm / 25.4 * 72;
    const page = pdf.addPage([points(layout.paperWidthMm), points(layout.paperHeightMm)]);
    const image = await pdf.embedJpg(await jpg.arrayBuffer());
    page.drawImage(image, { x: 0, y: 0, width: page.getWidth(), height: page.getHeight() });
    const pdfBlob = new Blob([await pdf.save()], { type: 'application/pdf' });
    return { individual, jpg, pdf: pdfBlob, layout };
  } finally {
    photo.width = photo.height = sheet.width = sheet.height = 1;
  }
}
