import JSZip from 'jszip';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

export const MAX_DOCX_BYTES = 25 * 1024 * 1024;
export const MAX_PDF_TO_DOCX_PAGES = 100;

const A4_WIDTH = 595.28;
const A4_HEIGHT = 841.89;
const PAGE_MARGIN = 54;
const CONTENT_WIDTH = A4_WIDTH - PAGE_MARGIN * 2;

function xmlEscape(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function normalizePdfText(value) {
  return String(value ?? '')
    .replaceAll('\u2018', "'")
    .replaceAll('\u2019', "'")
    .replaceAll('\u201C', '"')
    .replaceAll('\u201D', '"')
    .replaceAll('\u2013', '-')
    .replaceAll('\u2014', '-')
    .replaceAll('\u2026', '...')
    .replaceAll('\u00A0', ' ')
    .replaceAll('\t', '  ')
    .replace(/[^\x20-\x7E\xA1-\xFF]/g, '?');
}

function wrapText(text, font, fontSize, maxWidth) {
  const safe = normalizePdfText(text).trim();
  if (!safe) return [''];
  const words = safe.split(/\s+/);
  const lines = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
      current = candidate;
      continue;
    }
    if (current) lines.push(current);
    if (font.widthOfTextAtSize(word, fontSize) <= maxWidth) {
      current = word;
      continue;
    }
    let chunk = '';
    for (const ch of word) {
      const next = chunk + ch;
      if (chunk && font.widthOfTextAtSize(next, fontSize) > maxWidth) {
        lines.push(chunk);
        chunk = ch;
      } else {
        chunk = next;
      }
    }
    current = chunk;
  }
  if (current) lines.push(current);
  return lines.length ? lines : [''];
}

function getParagraphStyle(node) {
  const pStyle = node.getElementsByTagNameNS('*', 'pStyle')[0];
  const val = (pStyle?.getAttribute('w:val') || pStyle?.getAttribute('val') || '').toLowerCase();
  if (val === 'title' || val === 'heading1') return { fontSize: 18, bold: true, spaceAfter: 10, spaceBefore: 10 };
  if (val === 'heading2') return { fontSize: 14, bold: true, spaceAfter: 8, spaceBefore: 8 };
  if (val === 'heading3') return { fontSize: 12, bold: true, spaceAfter: 6, spaceBefore: 6 };
  const isList = node.getElementsByTagNameNS('*', 'numPr').length > 0;
  return { fontSize: 11, bold: false, spaceAfter: isList ? 4 : 6, spaceBefore: 0, isList };
}

function extractParagraphsFromXml(xmlText) {
  if (typeof DOMParser === 'undefined') {
    throw new Error('XML parsing is unavailable in this environment.');
  }
  const doc = new DOMParser().parseFromString(xmlText, 'application/xml');
  if (doc.getElementsByTagName('parsererror').length > 0) {
    throw new Error('This DOCX file contains invalid XML and could not be read.');
  }
  const nodes = Array.from(doc.getElementsByTagNameNS('*', 'p'));
  const paragraphs = [];
  for (const node of nodes) {
    const style = getParagraphStyle(node);
    const parts = [];
    let hasBold = false;
    const runs = Array.from(node.getElementsByTagNameNS('*', 'r'));
    for (const run of runs) {
      const rPr = run.getElementsByTagNameNS('*', 'rPr')[0];
      if (rPr && rPr.getElementsByTagNameNS('*', 'b').length > 0) hasBold = true;
      for (const child of Array.from(run.childNodes)) {
        const local = child.localName || child.nodeName;
        if (local === 't') parts.push(child.textContent || '');
        else if (local === 'tab') parts.push('\t');
        else if (local === 'br') parts.push('\n');
      }
    }
    const raw = parts.join('');
    if (!raw.trim()) {
      paragraphs.push({ text: '', ...style, bold: style.bold || hasBold });
      continue;
    }
    for (const line of raw.split('\n')) {
      paragraphs.push({
        text: style.isList ? `• ${line.trim()}` : line.trim(),
        ...style,
        bold: style.bold || (hasBold && raw.trim().length <= 120),
      });
    }
  }
  return paragraphs;
}

export async function docxToPdf(file) {
  if (!file || file.size < 1 || file.size > MAX_DOCX_BYTES) {
    throw new Error('Choose a .docx file up to 25 MB.');
  }
  const lower = (file.name || '').toLowerCase();
  if (lower.endsWith('.doc')) {
    throw new Error('Legacy .doc files are not supported in the browser. Save the file as .docx first.');
  }
  if (!lower.endsWith('.docx')) {
    throw new Error('Please choose a valid .docx Word document.');
  }

  let zip;
  try {
    zip = await JSZip.loadAsync(await file.arrayBuffer());
  } catch {
    throw new Error('Could not open this DOCX file. It may be corrupted or password-protected.');
  }

  const documentEntry = zip.file('word/document.xml');
  if (!documentEntry) {
    throw new Error('Missing word/document.xml. This does not appear to be a valid .docx file.');
  }

  const xmlText = await documentEntry.async('text');
  const paragraphs = extractParagraphsFromXml(xmlText);
  const warnings = [];
  if (zip.file(/word\/media\//).length > 0) {
    warnings.push('Embedded images are skipped in local browser conversion.');
  }
  if (/[^\x00-\xFF]/.test(paragraphs.map(p => p.text).join(''))) {
    warnings.push('Some non-Latin characters may appear as "?" because local PDF output uses standard Helvetica fonts.');
  }

  const pdfDoc = await PDFDocument.create();
  const regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  let page = pdfDoc.addPage([A4_WIDTH, A4_HEIGHT]);
  let y = A4_HEIGHT - PAGE_MARGIN;
  let renderedParagraphs = 0;

  const ensureSpace = (needed) => {
    if (y - needed < PAGE_MARGIN) {
      page = pdfDoc.addPage([A4_WIDTH, A4_HEIGHT]);
      y = A4_HEIGHT - PAGE_MARGIN;
    }
  };

  for (const para of paragraphs) {
    if (!para.text) {
      y -= 8;
      continue;
    }
    const font = para.bold ? boldFont : regularFont;
    const lineHeight = para.fontSize * 1.42;
    y -= para.spaceBefore || 0;
    const lines = wrapText(para.text, font, para.fontSize, CONTENT_WIDTH);
    for (const line of lines) {
      ensureSpace(lineHeight);
      page.drawText(line, {
        x: PAGE_MARGIN,
        y: y - para.fontSize,
        size: para.fontSize,
        font,
        color: rgb(0.08, 0.1, 0.15),
      });
      y -= lineHeight;
    }
    y -= para.spaceAfter || 4;
    renderedParagraphs += 1;
  }

  const bytes = await pdfDoc.save({ useObjectStreams: true });
  return {
    blob: new Blob([bytes], { type: 'application/pdf' }),
    pageCount: pdfDoc.getPageCount(),
    paragraphCount: renderedParagraphs,
    warnings,
  };
}

export async function buildDocxBlob(pages) {
  const zip = new JSZip();

  zip.file(
    '[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
</Types>`
  );

  zip.file(
    '_rels/.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`
  );

  zip.file(
    'word/_rels/document.xml.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`
  );

  zip.file(
    'word/styles.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal">
    <w:name w:val="Normal"/>
    <w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="22"/></w:rPr>
  </w:style>
</w:styles>`
  );

  const bodyParts = [];
  pages.forEach((lines, pageIndex) => {
    if (pageIndex > 0) {
      bodyParts.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>');
    }
    if (!lines.length) {
      bodyParts.push('<w:p><w:r><w:t xml:space="preserve"></w:t></w:r></w:p>');
      return;
    }
    for (const line of lines) {
      bodyParts.push(
        `<w:p><w:r><w:t xml:space="preserve">${xmlEscape(line)}</w:t></w:r></w:p>`
      );
    }
  });

  zip.file(
    'word/document.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${bodyParts.join('\n    ')}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1080" w:right="1080" w:bottom="1080" w:left="1080"/>
    </w:sectPr>
  </w:body>
</w:document>`
  );

  return zip.generateAsync({
    type: 'blob',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });
}

function groupPdfTextItemsIntoLines(items) {
  const rows = [];
  for (const item of items) {
    if (!item || typeof item.str !== 'string') continue;
    const text = item.str;
    if (!text.trim()) continue;
    const y = Math.round((item.transform?.[5] ?? 0) / 3);
    const x = item.transform?.[4] ?? 0;
    let row = rows.find(r => Math.abs(r.y - y) <= 1);
    if (!row) {
      row = { y, chunks: [] };
      rows.push(row);
    }
    row.chunks.push({ x, text });
  }
  rows.sort((a, b) => b.y - a.y);
  return rows.map(row =>
    row.chunks
      .sort((a, b) => a.x - b.x)
      .map(c => c.text)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim()
  ).filter(Boolean);
}

export async function pdfToDocx(file) {
  const { loadPdfPreview } = await import('./pdfPreview.js');
  const pdf = await loadPdfPreview(file);
  try {
    const pageLimit = Math.min(pdf.numPages, MAX_PDF_TO_DOCX_PAGES);
    const pages = [];
    let emptyPages = 0;
    let paragraphCount = 0;

    for (let i = 1; i <= pageLimit; i += 1) {
      const page = await pdf.getPage(i);
      try {
        const textContent = await page.getTextContent();
        const lines = groupPdfTextItemsIntoLines(textContent.items || []);
        if (!lines.length) emptyPages += 1;
        paragraphCount += lines.length;
        pages.push(lines);
      } finally {
        page.cleanup();
      }
    }

    const warnings = [];
    if (pdf.numPages > MAX_PDF_TO_DOCX_PAGES) {
      warnings.push(`Only the first ${MAX_PDF_TO_DOCX_PAGES} pages were converted.`);
    }
    if (emptyPages > 0) {
      warnings.push(
        `${emptyPages} page${emptyPages === 1 ? '' : 's'} had no selectable text (scanned/image pages require OCR).`
      );
    }

    if (!paragraphCount) throw new Error('No selectable text found. Scanned pages require OCR.');
    const blob = await buildDocxBlob(pages);
    return {
      blob,
      pageCount: pageLimit,
      paragraphCount,
      emptyPages,
      warnings,
    };
  } finally {
    await pdf.destroy();
  }
}
