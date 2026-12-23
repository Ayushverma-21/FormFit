import { useRef, useState } from 'react';
import ToolHelp from '../../features/foundation/ToolHelp';
import Breadcrumbs from '../../components/common/Breadcrumbs';
import { useTranslation } from 'react-i18next';
import { Download, RotateCcw, ShieldCheck, Upload } from '../../components/common/icons';
import useDocumentHead from '../../hooks/useDocumentHead';
import { downloadBlob, formatBytes } from '../../utils/imageUtils';
import { docxToPdf, pdfToDocx } from '../../utils/docxUtils';

export default function DocxPdfPage({ mode = 'docx-to-pdf' }) {
  const isDocxToPdf = mode === 'docx-to-pdf';
  const slug = isDocxToPdf ? 'word-to-pdf' : 'pdf-to-word';
  const { i18n, t } = useTranslation('foundation');
  const hindi = i18n.resolvedLanguage === 'hi';
  const text = (en, hi) => (hindi ? hi : en);

  const title = t(`${slug}.0`);
  const description = t(`${slug}.1`);
  useDocumentHead({ title: `${title} | FormFit`, description, canonicalPath: `/${slug}` });

  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const accept = isDocxToPdf
    ? '.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    : '.pdf,application/pdf';

  const onSelectFile = selected => {
    setError('');
    setResult(null);
    setFile(selected || null);
  };

  const handleConvert = async () => {
    if (!file) {
      setError(
        isDocxToPdf
          ? text('Choose a .docx file first.', 'पहले एक .docx फ़ाइल चुनें।')
          : text('Choose a PDF file first.', 'पहले एक PDF फ़ाइल चुनें।')
      );
      return;
    }
    setBusy(true);
    setError('');
    setResult(null);
    try {
      const converted = isDocxToPdf ? await docxToPdf(file) : await pdfToDocx(file);
      const base = file.name.replace(/\.(docx|pdf)$/i, '') || 'document';
      const outName = isDocxToPdf ? `${base}.pdf` : `${base}.docx`;
      setResult({ ...converted, outName });
    } catch (err) {
      setError(err?.message || text('Could not convert this file.', 'यह फ़ाइल कन्वर्ट नहीं हो सकी।'));
    } finally {
      setBusy(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setResult(null);
    setError('');
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-12">
      <Breadcrumbs items={[{label:t('pdf'),to:'/pdf-tools'},{label:title}]} />

      <header className="mt-4">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
        <p className="mt-3 max-w-2xl text-slate-600 dark:text-ff-heading">{description}</p>
        <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 dark:bg-ff-success-bg dark:text-ff-success">
          <ShieldCheck size={15} aria-hidden="true" />
          {text('Runs locally in your browser. Your file is never uploaded.', 'आपके ब्राउज़र में ही चलता है। फ़ाइल कहीं अपलोड नहीं होती।')}
        </p>
      </header>

      <section className="ff-card mt-8 rounded-2xl border-slate-200/90 p-6 shadow-none dark:border-ff-border sm:p-8">
        <div
          className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-10 text-center dark:border-ff-border dark:bg-ff-card/40"
          onDragOver={e => e.preventDefault()}
          onDrop={e => {
            e.preventDefault();
            if (busy) return;
            if (e.dataTransfer.files.length !== 1) {
              onSelectFile(null);
              setError(text('Choose one file at a time.', 'एक बार में एक फ़ाइल चुनें।'));
              return;
            }
            onSelectFile(e.dataTransfer.files[0]);
          }}
        >
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600 dark:bg-ff-info-bg dark:text-ff-link">
            <Upload size={22} aria-hidden="true" />
          </span>
          <label
            htmlFor="docx-pdf-input"
            className="mt-4 cursor-pointer text-sm font-semibold text-slate-900 dark:text-ff-heading"
          >
            {isDocxToPdf
              ? text('Choose a Word (.docx) file or drop it here', 'Word (.docx) फ़ाइल चुनें या यहाँ छोड़ें')
              : text('Choose a PDF file or drop it here', 'PDF फ़ाइल चुनें या यहाँ छोड़ें')}
          </label>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-ff-muted">
            {isDocxToPdf
              ? text('One .docx file up to 25 MB.', 'एक .docx फ़ाइल, अधिकतम 25 MB।')
              : text('One PDF up to 50 MB and 100 pages.', 'एक PDF, अधिकतम 50 MB और 100 पेज।')}
          </p>
          <input
            ref={inputRef}
            disabled={busy}
            id="docx-pdf-input"
            type="file"
            accept={accept}
            onChange={e => onSelectFile(e.target.files?.[0])}
            className="mt-4 block w-full max-w-xs cursor-pointer text-xs text-slate-600 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-blue-600 file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-blue-700 dark:text-ff-heading dark:file:bg-ff-button dark:hover:file:bg-ff-button-hover dark:file:text-white"
          />
          {file && (
            <p className="mt-3 text-sm font-medium text-slate-700 dark:text-ff-heading">
              {file.name} ({formatBytes(file.size)})
            </p>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            className="ff-btn-primary"
            onClick={handleConvert}
            disabled={busy || !file}
          >
            {busy
              ? text('Converting…', 'कन्वर्ट हो रहा है…')
              : isDocxToPdf
                ? text('Convert to PDF', 'PDF में बदलें')
                : text('Convert to DOCX', 'DOCX में बदलें')}
          </button>
          <button type="button" className="ff-btn-secondary" onClick={handleReset} disabled={busy}>
            <RotateCcw size={15} aria-hidden="true" />
            {text('Reset', 'रीसेट')}
          </button>
        </div>

        {error && (
          <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-ff-error-border dark:bg-ff-error-bg dark:text-ff-error">
            {error}
          </p>
        )}

        {result && (
          <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 dark:border-ff-success-border dark:bg-ff-success-bg">
            <h2 className="text-base font-semibold text-emerald-900 dark:text-ff-success">
              {text('Your file is ready to download', 'आपकी फ़ाइल डाउनलोड के लिए तैयार है')}
            </h2>
            <p className="mt-1.5 text-sm text-emerald-800 dark:text-ff-success">
              {result.outName} · {formatBytes(result.blob.size)} · {result.pageCount}{' '}
              {text(result.pageCount === 1 ? 'page' : 'pages', 'पेज')} · {result.paragraphCount}{' '}
              {text('paragraphs', 'पैराग्राफ')}
            </p>
            {result.warnings?.length > 0 && (
              <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-amber-800 dark:text-ff-warning">
                {result.warnings.map(warning => <li key={warning}>{warning}</li>)}
              </ul>
            )}
            <button
              type="button"
              className="ff-btn-primary mt-4"
              onClick={() => downloadBlob(result.blob, result.outName)}
            >
              <Download size={16} aria-hidden="true" />
              {text('Download', 'डाउनलोड करें')} {isDocxToPdf ? 'PDF' : 'DOCX'}
            </button>
          </div>
        )}
      </section>

      <aside className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/80 p-5 text-sm leading-6 text-slate-600 dark:border-ff-border dark:bg-ff-card/50 dark:text-ff-heading">
        <strong className="font-semibold text-slate-900 dark:text-ff-heading">
          {text('Browser conversion limits:', 'ब्राउज़र रूपांतरण की सीमाएँ:')}
        </strong>{' '}
        {isDocxToPdf
          ? text(
              'Converts text, headings, bold text and bullet lists from .docx into A4 PDF pages right in your browser. Complex tables, embedded images, custom fonts and exact Microsoft Word page layout are simplified.',
              'यह .docx के टेक्स्ट, हेडिंग, बोल्ड टेक्स्ट और बुलेट लिस्ट को ब्राउज़र में ही A4 PDF पेज में बदलता है। जटिल टेबल, एम्बेडेड इमेज, कस्टम फ़ॉन्ट और सटीक Microsoft Word लेआउट सरल कर दिए जाते हैं।'
            )
          : text(
              'Extracts selectable text from each PDF page into an editable .docx file. Scanned or image-only PDFs need OCR before conversion, and complex multi-column layouts or graphics are simplified.',
              'यह हर PDF पेज से चुने जा सकने वाले टेक्स्ट को एडिट करने योग्य .docx फ़ाइल में निकालता है। स्कैन या केवल इमेज वाली PDF के लिए OCR ज़रूरी है, और जटिल लेआउट या ग्राफ़िक्स सरल कर दिए जाते हैं।'
            )}
      </aside>
      <ToolHelp slug={slug} />
    </div>
  );
}
