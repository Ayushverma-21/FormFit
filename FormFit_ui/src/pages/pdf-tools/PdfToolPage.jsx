import { useEffect, useRef, useState } from 'react';
import ToolHelp from '../../features/foundation/ToolHelp';
import Breadcrumbs from '../../components/common/Breadcrumbs';
import { useTranslation } from 'react-i18next';
import { Download, FileArchive, FileText, RotateCcw, ShieldCheck, Upload } from '../../components/common/icons';
import { createZipBlob } from '../../utils/zipUtils';
import { checkPdfImage, defaultLayout } from '../../utils/pdfImage';
import PdfImageSettings, { InputThumbnail } from '../../components/tools/PdfImageSettings';
import PdfPageOrganizer from '../../components/tools/PdfPageOrganizer';
import useDocumentHead from '../../hooks/useDocumentHead';
import { downloadBlob, formatBytes } from '../../utils/imageUtils';
import {
  MAX_PDF_BYTES, MAX_PDF_RENDER_PAGES, PDF_PROCESSING_WARNING, addPageNumbers, addPdfWatermark,
  checkPdfInput, imagesToPdf, mergePdfs, openPdf, removePdfPages, splitPdf, transformPdf,
} from '../../utils/pdfUtils';

const MODE_SLUG = {
  images: 'jpg-to-pdf',
  merge: 'merge-pdf',
  split: 'split-pdf',
  extract: 'extract-pdf-pages',
  remove: 'remove-pdf-pages',
  reorder: 'organize-pdf',
  rotate: 'rotate-pdf',
  optimize: 'pdf-compressor',
  count: 'pdf-page-counter',
  render: 'pdf-to-jpg',
  number: 'add-page-numbers',
  watermark: 'pdf-watermark',
};

const ORGANIZER_MODES = ['extract', 'reorder'];
const MULTI_FILE_MODES = ['images', 'merge'];

const ACTION_LABELS = {
  images: ['Create PDF', 'PDF बनाएँ'],
  merge: ['Merge PDFs', 'PDF जोड़ें'],
  split: ['Split PDF', 'PDF विभाजित करें'],
  extract: ['Extract pages', 'पेज निकालें'],
  remove: ['Remove pages', 'पेज हटाएँ'],
  reorder: ['Save organized PDF', 'व्यवस्थित PDF सेव करें'],
  rotate: ['Rotate PDF', 'PDF घुमाएँ'],
  optimize: ['Optimize PDF', 'PDF ऑप्टिमाइज़ करें'],
  count: ['Count pages', 'पेज गिनें'],
  render: ['Convert to images', 'इमेज में बदलें'],
  number: ['Add page numbers', 'पेज नंबर जोड़ें'],
  watermark: ['Apply watermark', 'वॉटरमार्क लगाएँ'],
};

const POSITION_LABELS = [
  ['top-left', 'Top left', 'ऊपर बाएँ'],
  ['top-center', 'Top center', 'ऊपर मध्य'],
  ['top-right', 'Top right', 'ऊपर दाएँ'],
  ['bottom-left', 'Bottom left', 'नीचे बाएँ'],
  ['bottom-center', 'Bottom center', 'नीचे मध्य'],
  ['bottom-right', 'Bottom right', 'नीचे दाएँ'],
];

export default function PdfToolPage({ mode = 'merge', slug: slugProp, canonicalPath }) {
  const { i18n, t } = useTranslation('foundation');
  const hindi = i18n.resolvedLanguage === 'hi';
  const text = (en, hi) => (hindi ? hi : en);
  const slug = slugProp || MODE_SLUG[mode] || 'merge-pdf';
  const title = t(`${slug}.0`);
  const description = t(`${slug}.1`);
  const canonical = canonicalPath || `/${slug}`;
  useDocumentHead({ title: `${title} | FormFit`, description, canonicalPath: canonical });

  const [layout, setLayout] = useState(defaultLayout);
  const abort = useRef(null);
  const [files, setFiles] = useState([]);
  const [selection, setSelection] = useState('');
  const [rotation, setRotation] = useState(90);
  const [splitEvery, setSplitEvery] = useState(1);
  const [renderFormat, setRenderFormat] = useState(
    { 'pdf-to-png': 'image/png', 'pdf-to-gif': 'image/gif' }[slug] || 'image/jpeg'
  );
  const [renderSelection, setRenderSelection] = useState('');
  const [numberPosition, setNumberPosition] = useState('bottom-center');
  const [numberStart, setNumberStart] = useState(1);
  const [numberFormat, setNumberFormat] = useState('n');
  const [watermarkText, setWatermarkText] = useState('CONFIDENTIAL');
  const [watermarkOpacity, setWatermarkOpacity] = useState(0.18);
  const [watermarkSize, setWatermarkSize] = useState(56);
  const [watermarkAngle, setWatermarkAngle] = useState(45);
  const [result, setResult] = useState(null);
  const [outputs, setOutputs] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [zipping, setZipping] = useState(false);
  const [progress, setProgress] = useState(0);
  const generation = useRef(0);
  const processing = useRef(false);

  useEffect(() => () => {
    generation.current++;
    abort.current?.abort();
    processing.current = false;
  }, []);

  const clearOutput = () => {
    setResult(null);
    setOutputs([]);
    setError('');
  };

  const setInput = list => {
    setFiles(Array.from(list || []));
    setSelection('');
    setRenderSelection('');
    clearOutput();
    setBusy(false);
    setProgress(0);
  };

  const addInput = async list => {
    if (processing.current || zipping || !list?.length) return;
    const incoming = Array.from(list);
    const next = multiple ? [...files, ...incoming] : incoming;
    const token = ++generation.current;
    processing.current = true;
    setBusy(true);
    setProgress(0);
    clearOutput();
    try {
      if (!multiple && next.length > 1) throw new Error('Choose one PDF at a time.');
      if (acceptsImages && next.length > 100) throw new Error('Choose up to 100 images.');
      if (next.reduce((total, file) => total + file.size, 0) > MAX_PDF_BYTES) throw new Error('Choose up to 50 MB total.');
      for (const file of incoming) {
        if (token !== generation.current) return;
        if (acceptsImages) await checkPdfImage(file);
        else await checkPdfInput(file);
      }
      if (token === generation.current) setInput(next);
    } catch (failure) {
      if (token === generation.current) setError(failure.message);
    } finally {
      if (token === generation.current) setBusy(false);
      if (token === generation.current) processing.current = false;
    }
  };

  const reset = () => {
    abort.current?.abort();
    processing.current = false;
    setLayout(defaultLayout);
    generation.current++;
    setFiles([]);
    setSelection('');
    setRenderSelection('');
    clearOutput();
    setBusy(false);
    setProgress(0);
  };

  const run = async () => {
    if (processing.current || zipping || !files.length) return;
    processing.current = true;
    const token = ++generation.current;
    setBusy(true);
    setError('');
    setResult(null);
    setOutputs([]);
    setProgress(0);
    const controller = new AbortController();
    abort.current = controller;
    const update = value => { if (token === generation.current) setProgress(value); };
    try {
      const source = files[0];
      const base = String(source?.name || 'document').replace(/\.[^.]+$/, '').replace(/[<>:"|?*\u0000-\u001f]/g, '_').trim() || 'document';
      let single = null;
      let many = [];
      let info = null;
      if (mode === 'images') {
        single = { blob: await imagesToPdf(files, update, { ...layout, signal: controller.signal }), name: files.length === 1 ? base + '.pdf' : 'formfit-images.pdf' };
      } else if (mode === 'merge') {
        single = { blob: await mergePdfs(files, update, controller.signal), name: 'formfit-merged.pdf' };
      } else if (mode === 'split') {
        const parts = await splitPdf(source, { every: Number(splitEvery), signal: controller.signal, onProgress: update });
        many = parts.map(part => ({
          blob: part.blob,
          name: `${base}-${part.name}`,
          detail: `${part.pageCount} ${text('pages', 'पेज')} (${part.startPage}–${part.endPage})`,
        }));
        update(100);
      } else if (mode === 'extract') {
        single = { blob: await transformPdf(source, { selection }), name: `${base}-extracted.pdf` };
        update(100);
      } else if (mode === 'remove') {
        single = { blob: await removePdfPages(source, selection), name: `${base}-pages-removed.pdf` };
        update(100);
      } else if (mode === 'reorder') {
        single = { blob: await transformPdf(source, { selection }), name: `${base}-organized.pdf` };
        update(100);
      } else if (mode === 'rotate') {
        single = { blob: await transformPdf(source, { selection: '', rotation: Number(rotation) }), name: `${base}-rotated.pdf` };
        update(100);
      } else if (mode === 'optimize') {
        single = { blob: await transformPdf(source, { optimize: true }), name: `${base}-optimized.pdf`, originalSize: source.size };
        update(100);
      } else if (mode === 'count') {
        const document = await openPdf(source);
        info = { pages: document.getPageCount(), size: source.size };
        update(100);
      } else if (mode === 'render') {
        const { renderPdfPagesToImages } = await import('../../utils/pdfPreview');
        many = await renderPdfPagesToImages(source, {
          signal: controller.signal,
          format: renderFormat,
          selection: renderSelection,
          quality: 0.9,
          scale: 1.5,
          onProgress: update,
        });
      } else if (mode === 'number') {
        single = {
          blob: await addPageNumbers(source, { position: numberPosition, startNumber: Number(numberStart), format: numberFormat }),
          name: `${base}-numbered.pdf`,
        };
        update(100);
      } else if (mode === 'watermark') {
        single = {
          blob: await addPdfWatermark(source, {
            text: watermarkText,
            opacity: Number(watermarkOpacity),
            fontSize: Number(watermarkSize),
            rotation: Number(watermarkAngle),
          }),
          name: `${base}-watermarked.pdf`,
        };
        update(100);
      }
      if (token !== generation.current) return;
      if (single) setResult(single);
      if (many.length) setOutputs(many);
      if (info) setResult({ info, name: source.name });
      setProgress(100);
    } catch (failure) {
      if (token === generation.current) setError(failure.message || 'The file could not be processed.');
    } finally {
      if (token === generation.current) {
        processing.current = false;
        setBusy(false);
      }
    }
  };

  const downloadZip = async () => {
    if (zipping || !outputs.length) return;
    const token = generation.current;
    setZipping(true);
    setError('');
    try {
      const zip = await createZipBlob(outputs.map(({ name, blob }) => ({ name, blob })));
      if (token === generation.current) downloadBlob(zip, mode === 'render' ? 'formfit-pdf-images.zip' : 'formfit-split-pdf.zip');
    } catch (failure) {
      if (token === generation.current) setError(failure.message || 'The ZIP archive could not be created.');
    } finally {
      setZipping(false);
    }
  };

  const acceptsImages = mode === 'images';
  const multiple = MULTI_FILE_MODES.includes(mode);
  const action = ACTION_LABELS[mode]?.[hindi ? 1 : 0] || text('Process', 'प्रोसेस करें');
  const selectionHint = text('Page numbers or ranges, e.g. 3,1-2 (blank means all pages)', 'पेज नंबर या रेंज, जैसे 3,1-2 (खाली = सभी पेज)');

  return (
    <section className="mx-auto max-w-4xl space-y-6 px-4 py-12 sm:px-6">
      <Breadcrumbs items={[{label:t('pdf'),to:'/pdf-tools'},{label:title}]} />

      <header data-gsap-reveal>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700 dark:text-ff-link">{text('PDF tools', 'PDF टूल्स')}</p>
        <h1 className="mt-2 flex items-center gap-3 text-3xl font-bold tracking-tight"><FileText aria-hidden="true" />{title}</h1>
        <p className="mt-3 max-w-2xl leading-7 text-slate-600 dark:text-ff-heading">{description}</p>
        <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-ff-success-bg dark:text-ff-success">
          <ShieldCheck size={15} aria-hidden="true" />
          {text('Runs in your browser · No file uploads · No account', 'आपके ब्राउज़र में चलता है · कोई फ़ाइल अपलोड नहीं · खाता नहीं')}
        </p>
      </header>

      {mode !== 'count' && !acceptsImages && (
        <p className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950 dark:border-ff-warning-border dark:bg-ff-warning-bg dark:text-ff-warning">
          {text(
            PDF_PROCESSING_WARNING,
            'PDF बदलने से डिजिटल हस्ताक्षर अमान्य हो जाते हैं और फ़ॉर्म, टिप्पणियाँ, बुकमार्क या एक्सेसिबिलिटी जानकारी बदल सकती है। मूल फ़ाइल रखें। ऑप्टिमाइज़ करने से फ़ाइल छोटी होने की गारंटी नहीं है और इमेज डाउनसैंपल नहीं होतीं।',
          )}
        </p>
      )}

      <label
        className="ff-card block cursor-pointer border-dashed p-8 text-center transition-colors hover:border-blue-400 dark:hover:border-ff-link"
        onDragOver={event => event.preventDefault()}
        onDrop={event => {
          event.preventDefault();
          addInput(event.dataTransfer.files);
        }}
      >
        <Upload aria-hidden="true" className="mx-auto mb-3 text-blue-600 dark:text-ff-link" />
        <span className="block font-semibold">
          {multiple || acceptsImages
            ? text('Choose or drop files', 'फ़ाइलें चुनें या यहाँ छोड़ें')
            : text('Choose or drop a PDF', 'PDF चुनें या यहाँ छोड़ें')}
        </span>
        <span className="mt-1 block text-xs leading-5 text-slate-500 dark:text-ff-muted">
          {acceptsImages && text('JPG or PNG images, up to 100 files and 50 MB total. Each image becomes a PDF page.', 'JPG या PNG इमेज, अधिकतम 100 फ़ाइलें और कुल 50 MB। हर इमेज एक PDF पेज बनेगी।')}
          {mode === 'merge' && text('Two or more PDFs, up to 50 MB total and 200 pages after merging.', 'दो या अधिक PDF, कुल अधिकतम 50 MB और जोड़ने के बाद 200 पेज तक।')}
          {!acceptsImages && !multiple && mode !== 'render' && text('One PDF up to 50 MB and 200 pages.', 'एक PDF, अधिकतम 50 MB और 200 पेज।')}
          {mode === 'render' && text(`One PDF up to 50 MB. Up to ${MAX_PDF_RENDER_PAGES} pages can be rendered per run.`, `एक PDF, अधिकतम 50 MB। एक बार में अधिकतम ${MAX_PDF_RENDER_PAGES} पेज इमेज में बदले जा सकते हैं।`)}
        </span>
        <input
          type="file"
          className="sr-only"
          accept={acceptsImages ? '.jpeg,.jpg,.png,image/jpeg,image/png' : 'application/pdf,.pdf'}
          multiple={multiple}
          disabled={busy || zipping}
          onClick={event => { event.currentTarget.value = ''; }}
          onChange={event => addInput(event.target.files)}
        />
      </label>

      {files.length > 0 && (
        <ol className="space-y-2">
          {files.map((file, index) => (
            <li key={`${index}-${file.name}`} className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-white p-3 text-sm dark:border-ff-border dark:bg-ff-card">
              {acceptsImages && <InputThumbnail file={file} />}
              <span className="min-w-0 flex-1 break-all">{index + 1}. {file.name} · {formatBytes(file.size)}</span>
              {multiple && index < files.length - 1 && (
                <button type="button" className="ff-btn-secondary px-3 py-1.5 text-xs" disabled={busy || zipping}
                  onClick={() => {
                    const next = [...files];
                    [next[index], next[index + 1]] = [next[index + 1], next[index]];
                    setInput(next);
                  }}>{text('Move later', 'बाद में रखें')}</button>
              )}
              {multiple && index > 0 && (
                <button
                  type="button"
                  className="ff-btn-secondary px-3 py-1.5 text-xs"
                  disabled={busy || zipping}
                  onClick={() => {
                    const next = [...files];
                    [next[index - 1], next[index]] = [next[index], next[index - 1]];
                    setInput(next);
                  }}
                >
                  {text('Move earlier', 'पहले रखें')}
                </button>
              )}
              <button
                type="button"
                className="ff-btn-secondary px-3 py-1.5 text-xs"
                disabled={busy || zipping}
                onClick={() => setInput(files.filter((_, itemIndex) => itemIndex !== index))}
              >
                {text('Remove', 'हटाएँ')}
              </button>
            </li>
          ))}
        </ol>
      )}

      {acceptsImages && <PdfImageSettings value={layout} disabled={busy || zipping} text={text}
        onChange={next => { setLayout(next); clearOutput(); }} />}

      {mode === 'split' && (
        <label className="block text-sm font-medium">
          {text('Pages per output PDF', 'हर आउटपुट PDF में पेज')}
          <input
            className="ff-input mt-2 max-w-xs"
            type="number"
            min="1"
            max="200"
            step="1"
            value={splitEvery}
            disabled={busy || zipping}
            onChange={event => { setSplitEvery(event.target.value); clearOutput(); }}
          />
          <span className="mt-2 block text-xs font-normal leading-5 text-slate-500 dark:text-ff-muted">
            {text('Use 1 for one PDF per page, or choose a larger group size. Every output stays in this browser until you download it.', 'हर पेज की अलग PDF के लिए 1 रखें, या बड़ा समूह आकार चुनें। हर आउटपुट डाउनलोड तक इसी ब्राउज़र में रहता है।')}
          </span>
        </label>
      )}

      {['extract', 'reorder'].includes(mode) && (
        <label className="block text-sm font-medium">
          {mode === 'extract'
            ? text('Pages to extract and order (blank means all)', 'निकालने और क्रम में रखने वाले पेज (खाली = सभी)')
            : text('Pages in output order (blank means all)', 'आउटपुट क्रम में पेज (खाली = सभी)')}
          <input
            className="ff-input mt-2"
            value={selection}
            placeholder="3,1-2"
            disabled={busy || zipping}
            onChange={event => { setSelection(event.target.value); clearOutput(); }}
          />
        </label>
      )}

      {mode === 'remove' && (
        <label className="block text-sm font-medium">
          {text('Pages to remove', 'हटाने वाले पेज')}
          <input
            className="ff-input mt-2"
            value={selection}
            placeholder={text('e.g. 2 or 3-4', 'जैसे 2 या 3-4')}
            disabled={busy || zipping}
            onChange={event => { setSelection(event.target.value); clearOutput(); }}
          />
          <span className="mt-2 block text-xs font-normal text-slate-500 dark:text-ff-muted">{selectionHint}</span>
        </label>
      )}

      {ORGANIZER_MODES.includes(mode) && (
        <PdfPageOrganizer
          file={files[0]}
          selection={selection}
          disabled={busy || zipping}
          text={text}
          onChange={value => { setSelection(value); clearOutput(); }}
        />
      )}

      {mode === 'rotate' && (
        <label className="block max-w-xs text-sm font-medium">
          {text('Clockwise rotation for all pages', 'सभी पेजों के लिए घड़ी की दिशा में घुमाव')}
          <select className="ff-input mt-2" value={rotation} onChange={event => { setRotation(event.target.value); clearOutput(); }} disabled={busy || zipping}>
            {[90, 180, 270].map(value => <option key={value} value={value}>{value}°</option>)}
          </select>
        </label>
      )}

      {mode === 'render' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium">
            {text(`Pages to render (blank means all, max ${MAX_PDF_RENDER_PAGES})`, `बदलने वाले पेज (खाली = सभी, अधिकतम ${MAX_PDF_RENDER_PAGES})`)}
            <input
              className="ff-input mt-2"
              value={renderSelection}
              placeholder="1-5"
              disabled={busy || zipping}
              onChange={event => { setRenderSelection(event.target.value); clearOutput(); }}
            />
            <span className="mt-2 block text-xs font-normal leading-5 text-slate-500 dark:text-ff-muted">
              {text('Rendered pages are images, so text is no longer selectable.', 'बदले गए पेज इमेज होते हैं, इसलिए टेक्स्ट चुनने योग्य नहीं रहता।')}
            </span>
          </label>
          <label className="block text-sm font-medium">
            {text('Image format', 'इमेज फ़ॉर्मेट')}
            <select className="ff-input mt-2" value={renderFormat} onChange={event => { setRenderFormat(event.target.value); clearOutput(); }} disabled={busy || zipping}>
              <option value="image/jpeg">JPG</option>
              <option value="image/png">PNG</option>
              <option value="image/gif">{text('GIF (one per page, 256 colors)', 'GIF (प्रति पेज एक, 256 रंग)')}</option>
            </select>
          </label>
        </div>
      )}

      {mode === 'number' && (
        <fieldset disabled={busy || zipping} className="grid min-w-0 gap-4 sm:grid-cols-3">
          <label className="block text-sm font-medium">
            {text('Position', 'स्थान')}
            <select className="ff-input mt-2" value={numberPosition} onChange={event => { setNumberPosition(event.target.value); clearOutput(); }}>
              {POSITION_LABELS.map(([value, en, hi]) => <option key={value} value={value}>{text(en, hi)}</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium">
            {text('Start at', 'शुरुआत')}
            <input className="ff-input mt-2" type="number" min="1" max="10000" step="1" value={numberStart} onChange={event => { setNumberStart(event.target.value); clearOutput(); }} />
          </label>
          <label className="block text-sm font-medium">
            {text('Format', 'फ़ॉर्मेट')}
            <select className="ff-input mt-2" value={numberFormat} onChange={event => { setNumberFormat(event.target.value); clearOutput(); }}>
              <option value="n">{text('1, 2, 3…', '1, 2, 3…')}</option>
              <option value="n-of-total">{text('1 / 5', '1 / 5')}</option>
            </select>
          </label>
        </fieldset>
      )}

      {mode === 'watermark' && (
        <fieldset disabled={busy || zipping} className="grid min-w-0 gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium sm:col-span-2">
            {text('Watermark text', 'वॉटरमार्क टेक्स्ट')}
            <input className="ff-input mt-2" maxLength={60} value={watermarkText} onChange={event => { setWatermarkText(event.target.value); clearOutput(); }} />
            <span className="mt-2 block text-xs font-normal text-slate-500 dark:text-ff-muted">{text('Up to 60 characters. Placed on every page.', 'अधिकतम 60 अक्षर। हर पेज पर लगाया जाएगा।')}</span>
          </label>
          <label className="block text-sm font-medium">
            {text('Opacity', 'अपारदर्शिता')}: {Math.round(Number(watermarkOpacity) * 100)}%
            <input className="mt-3 w-full accent-[#2563EB] dark:accent-ff-accent" type="range" min="0.05" max="0.6" step="0.05" value={watermarkOpacity} onChange={event => { setWatermarkOpacity(event.target.value); clearOutput(); }} />
          </label>
          <label className="block text-sm font-medium">
            {text('Font size', 'फ़ॉन्ट आकार')}: {watermarkSize}
            <input className="mt-3 w-full accent-[#2563EB] dark:accent-ff-accent" type="range" min="16" max="120" step="4" value={watermarkSize} onChange={event => { setWatermarkSize(event.target.value); clearOutput(); }} />
          </label>
          <label className="block text-sm font-medium">
            {text('Angle', 'कोण')}: {watermarkAngle}°
            <input className="mt-3 w-full accent-[#2563EB] dark:accent-ff-accent" type="range" min="-90" max="90" step="15" value={watermarkAngle} onChange={event => { setWatermarkAngle(event.target.value); clearOutput(); }} />
          </label>
        </fieldset>
      )}

      <div className="flex flex-wrap gap-3">
        <button type="button" className="ff-btn-primary" disabled={!files.length || busy || zipping || (mode === 'merge' && files.length < 2)} onClick={run}>
          {busy ? text('Processing…', 'प्रोसेस हो रहा है…') : action}
        </button>
        <button type="button" className="ff-btn-secondary" disabled={zipping} onClick={reset}>
          <RotateCcw size={16} aria-hidden="true" /> {busy ? text('Cancel', 'रद्द करें') : text('Reset', 'रीसेट')}
        </button>
      </div>

      {busy && <progress className="w-full" max="100" value={progress} aria-label={text('Processing progress', 'प्रोसेसिंग प्रगति')} />}

      {error && <p role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700 dark:border-ff-error-border dark:bg-ff-error-bg dark:text-ff-error">{error}</p>}

      {result?.info && (
        <div role="status" className="ff-card space-y-2 p-5">
          <p className="font-semibold">{result.name}</p>
          <p>{text('Pages', 'पेज')}: <strong>{result.info.pages}</strong></p>
          <p>{text('File size', 'फ़ाइल साइज़')}: {formatBytes(result.info.size)}</p>
        </div>
      )}

      {result?.blob && (
        <div className="ff-card space-y-3 p-5">
          <p role="status" className="text-sm leading-6">
            <strong>{text('Output ready', 'आउटपुट तैयार')}:</strong> {result.name} · {formatBytes(result.blob.size)}
          </p>
          <PdfPageOrganizer file={result.blob} selection="" previewOnly text={text} />
          {mode === 'optimize' && result.blob.size >= result.originalSize && (
            <p className="text-sm leading-6 text-slate-600 dark:text-ff-heading">
              {text('This PDF did not become smaller. Keep the original if no other changes are needed.', 'यह PDF छोटी नहीं हुई। अन्य बदलाव आवश्यक नहीं हैं तो मूल फ़ाइल रखें।')}
            </p>
          )}
          <button type="button" className="ff-btn-primary" onClick={() => downloadBlob(result.blob, result.name)}>
            <Download size={16} aria-hidden="true" /> {text('Download', 'डाउनलोड')}
          </button>
        </div>
      )}

      {outputs.length > 0 && (
        <div className="ff-card space-y-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p role="status" className="font-semibold">
              {text('Output files', 'आउटपुट फ़ाइलें')}: {outputs.length}
            </p>
            <button type="button" className="ff-btn-primary" disabled={zipping} onClick={downloadZip}>
              <FileArchive size={16} aria-hidden="true" />
              {zipping ? text('Preparing ZIP…', 'ZIP तैयार हो रही है…') : text('Download all as ZIP', 'सभी ZIP में डाउनलोड करें')}
            </button>
          </div>
          <ul className="space-y-2">
            {outputs.map((item, index) => (
              <li key={`${item.name}-${index}`} className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 p-3 text-sm dark:border-ff-border">
                <span className="min-w-0 flex-1 break-all">
                  {item.name}{item.detail ? ` · ${item.detail}` : ''} · {formatBytes(item.blob.size)}
                </span>
                <button type="button" className="ff-btn-secondary px-3 py-1.5 text-xs" onClick={() => downloadBlob(item.blob, item.name)}>
                  <Download size={14} aria-hidden="true" /> {text('Download', 'डाउनलोड')}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <ToolHelp slug={slug} />
    </section>
  );
}
