import { useEffect, useRef, useState } from 'react';
import { parsePageSelection } from '../../utils/pdfUtils';

export default function PdfPageOrganizer({ file, selection, onChange, disabled, text, previewOnly = false }) {
  const [pdf, setPdf] = useState(null), [page, setPage] = useState(1);
  const [error, setError] = useState(false), [loading, setLoading] = useState(false);
  const canvas = useRef(null);
  useEffect(() => {
    let active = true, loaded;
    setPdf(null); setPage(1); setError(false);
    if (file) import('../../utils/pdfPreview').then(async ({ loadPdfPreview }) => {
      loaded = await loadPdfPreview(file);
      if (active) setPdf(loaded);
      else await loaded.destroy();
    }).catch(() => { if (active) setError(true); });
    return () => { active = false; if (loaded) void loaded.destroy(); };
  }, [file]);
  // Render one bounded thumbnail instead of allocating canvases for every page.
  useEffect(() => {
    if (!pdf) return;
    let active = true;
    const offscreen = window.document.createElement('canvas');
    setLoading(true); setError(false);
    import('../../utils/pdfPreview').then(async ({ renderPdfThumbnail }) => {
      await renderPdfThumbnail(pdf, page, offscreen);
      if (active && canvas.current) {
        canvas.current.width = offscreen.width; canvas.current.height = offscreen.height;
        canvas.current.getContext('2d').drawImage(offscreen, 0, 0);
      }
    }).catch(() => { if (active) setError(true); }).finally(() => {
      offscreen.width = offscreen.height = 0;
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [pdf, page]);
  if (!file) return null;
  let pages = [], invalid = false;
  if (pdf) {
    try { pages = parsePageSelection(selection, pdf.numPages); }
    catch { invalid = true; }
  }
  const save = next => onChange(next.map(value => value + 1).join(','));
  const move = (index, offset) => {
    const next = [...pages];
    [next[index], next[index + offset]] = [next[index + offset], next[index]];
    save(next);
  };
  return <section className="ff-card space-y-4 p-4" aria-label={previewOnly ? text('PDF preview', 'PDF प्रीव्यू') : text('Organize PDF pages', 'PDF पेज व्यवस्थित करें')}>
    <h2 className="text-xl font-semibold">{previewOnly ? text('PDF preview', 'PDF प्रीव्यू') : text('Preview and arrange pages', 'पेज देखें और क्रम बदलें')}</h2>
    {error && <p role="alert">{text('Preview unavailable. The PDF may be encrypted or damaged.', 'पूर्वावलोकन उपलब्ध नहीं है। PDF एन्क्रिप्टेड या क्षतिग्रस्त हो सकती है।')}</p>}
    {(!pdf || loading) && !error && <p role="status">{text('Loading preview…', 'पूर्वावलोकन लोड हो रहा है…')}</p>}
    {pdf && <>
      <div className="flex flex-wrap items-center gap-3">
        <button className="ff-btn-secondary" disabled={page === 1 || loading} onClick={() => setPage(page - 1)}>{text('Previous page', 'पिछला पेज')}</button>
        <span aria-live="polite">{text('Page', 'पेज')} {page} / {pdf.numPages}</span>
        <button className="ff-btn-secondary" disabled={page === pdf.numPages || loading} onClick={() => setPage(page + 1)}>{text('Next page', 'अगला पेज')}</button>
      </div>
      <canvas ref={canvas} className={`ff-preview mx-auto max-h-96 max-w-full ${loading || error ? 'hidden' : ''}`} aria-label={`${text('Preview of page', 'पेज का पूर्वावलोकन')} ${page}`} />
      {!previewOnly && <>
      <p>{text('Output order: move or remove pages below.', 'आउटपुट क्रम: नीचे पेज हटाएँ या क्रम बदलें।')}</p>
      {invalid && <p role="alert">{text('Correct the page selection above.', 'ऊपर पेज चयन ठीक करें।')}</p>}
      <ol className="max-h-80 space-y-2 overflow-y-auto">{pages.map((number, index) => <li key={number} className="flex flex-wrap items-center gap-2 rounded-lg border border-ff-border p-2">
        <button className="ff-btn-secondary" disabled={loading} onClick={() => setPage(number + 1)}>{text('Preview page', 'पेज देखें')} {number + 1}</button>
        <button className="ff-btn-secondary" disabled={disabled || index === 0} aria-label={`${text('Move earlier: page', 'पहले रखें: पेज')} ${number + 1}`} onClick={() => move(index, -1)}>{text('Earlier', 'पहले')}</button>
        <button className="ff-btn-secondary" disabled={disabled || index === pages.length - 1} aria-label={`${text('Move later: page', 'बाद में रखें: पेज')} ${number + 1}`} onClick={() => move(index, 1)}>{text('Later', 'बाद में')}</button>
        <button className="ff-btn-secondary" disabled={disabled || pages.length === 1} aria-label={`${text('Remove page', 'पेज हटाएँ')} ${number + 1}`} onClick={() => save(pages.filter(value => value !== number))}>{text('Remove', 'हटाएँ')}</button>
      </li>)}</ol>
      <button className="ff-btn-secondary" disabled={disabled} onClick={() => onChange('')}>{text('Restore all pages', 'सभी पेज वापस लाएँ')}</button>
      </>}
    </>}
  </section>;
}
