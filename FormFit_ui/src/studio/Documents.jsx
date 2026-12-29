import FileDropzone from '../components/common/FileDropzone';
import { useMemo, useState } from 'react';
import { Result, useUrl } from './Studio';
import { readPhoto } from '../utils/background';
import { loadPdfPreview, renderPdfPage } from '../utils/pdfPreview';
export default function Documents({ busy, slug, run, hi }) {
  const sign = slug === 'sign-pdf',
    pdf = slug !== 'image-to-text',
    ocr = !sign && slug !== 'pdf-text';
  const [file, select] = useState(),
    [stamp, choose] = useState(),
    [page, setPage] = useState(1),
    [lang, setLang] = useState(hi ? 'hin' : 'eng');
  const [text, set] = useState(''),
    [confidence, score] = useState(''),
    [out, save] = useState(),
    [message, notify] = useState('');
  const [preview, show] = useState();
  const url = useUrl(preview);
  function pick(file) {
    show(null);
    select(null);
    clear();
    if (pdf) {
      select(file);
      return;
    }
    run(async (signal) => {
      const source = await readPhoto(file);
      URL.revokeObjectURL(source.url);
      signal.throwIfAborted();
      if (source.width * source.height > 8000000) throw Error('Please resize the scan to 8 MP or less.');
      show(file);
      select(file);
    });
  }
  const txt = useMemo(() => (text ? new Blob([text], { type: 'text/plain;charset=utf-8' }) : null), [text]);
  function clear() {
    save(null);
    set('');
    score('');
    notify('');
  }
  async function execute(signal, progress) {
    clear();
    let doc, worker, source;
    try {
      if (pdf) doc = await loadPdfPreview(file);
      else {
        source = await readPhoto(file);
        if (source.width * source.height > 8000000) throw Error('Please resize the scan to 8 MP or less.');
      }
      signal.throwIfAborted();
      if (sign) {
        if (!Number.isInteger(page) || page < 1 || page > doc.numPages)
          throw Error('Select a page in the document.');
        source = await readPhoto(stamp);
        const { PDFDocument } = await import('pdf-lib');
        const target = await PDFDocument.load(await file.arrayBuffer()),
          sheet = target.getPage(page - 1);
        const c = document.createElement('canvas');
        c.width = source.width;
        c.height = source.height;
        c.getContext('2d').drawImage(source.img, 0, 0);
        const mark = await target.embedPng(c.toDataURL());
        const { width, height } = mark.scaleToFit(sheet.getWidth() * 0.25, sheet.getHeight() * 0.12);
        sheet.drawImage(mark, {
          x: sheet.getWidth() * 0.95 - width,
          y: sheet.getHeight() * 0.05,
          width,
          height,
        });
        const bytes = await target.save();
        signal.throwIfAborted();
        save(new Blob([bytes], { type: 'application/pdf' }));
        return;
      }
      const total = doc?.numPages || 1;
      if (ocr && total > 12) throw Error('Split the document into groups of 12 pages or fewer.');
      let current = 1;
      if (ocr) {
        const { createWorker } = await import('tesseract.js');
        const root = location.origin + '/engines';
        worker = await createWorker(lang, 1, {
          workerPath: root + '/worker.min.js',
          langPath: root,
          corePath: root,
          cacheMethod: 'none',
          logger: (m) =>
            progress(current + '/' + total + ' · ' + m.status + ' ' + Math.round(m.progress * 100) + '%'),
        });
        signal.throwIfAborted();
        signal.addEventListener('abort', () => worker.terminate(), { once: true });
      }
      const lines = [],
        scores = [];
      for (; current <= total; current++) {
        signal.throwIfAborted();
        if (ocr) {
          const canvas = document.createElement('canvas');
          if (doc) {
            const sheet = await doc.getPage(current),
              view = sheet.getViewport({ scale: 1 });
            await renderPdfPage(
              doc,
              current,
              canvas,
              Math.min(1.75, 2500 / Math.max(view.width, view.height)),
            );
          }
          const { data } = await worker.recognize(doc ? canvas : source.img);
          lines.push(data.text);
          scores.push(data.confidence);
          canvas.width = 1;
        } else {
          progress('Reading page ' + current + '/' + total);
          const sheet = await doc.getPage(current),
            content = await sheet.getTextContent();
          lines.push(content.items.map((i) => (i.str || '') + (i.hasEOL ? '\n' : ' ')).join(''));
          sheet.cleanup();
        }
      }
      signal.throwIfAborted();
      if (!lines.join('').trim())
        throw Error(ocr ? 'No text recognized. Try a sharper scan.' : 'No embedded text. Try PDF OCR.');
      set(lines.join('\n\n'));
      if (ocr)
        score(
          'Mean confidence ' +
            Math.round(scores.reduce((a, b) => a + b, 0) / total) +
            '% · Review names and numbers.',
        );
    } finally {
      if (source) URL.revokeObjectURL(source.url);
      await worker?.terminate();
      await doc?.destroy();
    }
  }
  return (
    <>
      <FileDropzone
        disabled={busy}
        paste={!pdf}
        accept={pdf ? 'application/pdf' : 'image/jpeg,image/png,image/webp'}
        title={
          pdf
            ? hi
              ? 'PDF चुनें या छोड़ें'
              : 'Choose or drop a PDF'
            : hi
              ? 'फ़ोटो चुनें या छोड़ें'
              : 'Choose or drop a document image'
        }
        hint={file?.name || (pdf ? 'PDF · 50 MB' : 'JPG, PNG, WebP · 8 MP')}
        onFilesSelected={pick}
      />
      {url && !pdf && <img alt="Original" className="max-h-48" src={url} />}
      {sign && (
        <>
          <label>
            {hi ? 'हस्ताक्षर फ़ोटो · नीचे दाईं ओर' : 'Signature image · bottom right'}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => {
                clear();
                choose(e.target.files[0]);
              }}
            />
          </label>
          <label>
            Page
            <input
              type="number"
              min="1"
              value={page}
              onChange={(e) => {
                clear();
                setPage(+e.target.value);
              }}
            />
          </label>
        </>
      )}
      {ocr && (
        <label>
          {hi ? 'पहचान की भाषा' : 'Recognition language'}
          <select
            value={lang}
            onChange={(e) => {
              clear();
              setLang(e.target.value);
            }}
          >
            <option value="eng">English</option>
            <option value="hin">हिन्दी</option>
          </select>
        </label>
      )}
      <button className="ff-btn-primary" disabled={!file || (sign && !stamp)} onClick={() => run(execute)}>
        {sign ? (hi ? 'हस्ताक्षर लगाएँ' : 'Apply signature') : hi ? 'टेक्स्ट निकालें' : 'Extract text'}
      </button>
      {(confidence || text) && (
        <>
          <p>{confidence}</p>
          <textarea
            aria-label="Extracted text"
            className="ff-input h-52"
            value={text}
            onChange={(e) => set(e.target.value)}
          />
          <button
            className="ff-btn-secondary"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(text);
                notify('Copied');
              } catch {
                notify('Select and copy manually.');
              }
            }}
          >
            {hi ? 'टेक्स्ट कॉपी करें' : 'Copy text'}
          </button>{' '}
          {message}
        </>
      )}
      <Result blob={sign ? out : txt} name={sign ? 'signed.pdf' : 'text.txt'} />
    </>
  );
}
