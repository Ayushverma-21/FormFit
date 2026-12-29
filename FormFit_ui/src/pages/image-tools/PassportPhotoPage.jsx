import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom'
import ToolHelp from '../../features/foundation/ToolHelp';
import Breadcrumbs from '../../components/common/Breadcrumbs';
import useDocumentHead from '../../hooks/useDocumentHead';
import FileDropzone from '../../components/common/FileDropzone';
import ImageCropModal from '../../components/tools/ImageCropModal';
import useTaskGuard from '../../hooks/useTaskGuard';
import { downloadBlob, formatBytes, loadImageFromFile } from '../../utils/imageUtils';
import { createPhotoSheet } from '../../utils/passportUtils';

export default function PassportPhotoPage({ heading, intro } = {}) {
  const { t, i18n } = useTranslation('foundation');
  const slug = heading ? 'passport-photo-print-sheet' : 'passport-photo-maker';
  useDocumentHead({ title:t(slug + '.0') + ' | FormFit', description:t(slug + '.1'), canonicalPath:'/' + slug });
  const text = (en, hi) => i18n.resolvedLanguage === 'hi' ? hi : en;
  const task = useTaskGuard();
  const [source, setSource] = useState(null), [crop, setCrop] = useState(null), [cropOpen, setCropOpen] = useState(false);
  const [options, setOptions] = useState({ widthMm: 35, heightMm: 45, dpi: 300, copies: 6, paper: 'a4' });
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [result, setResult] = useState(null);
  useEffect(() => () => { if (source) URL.revokeObjectURL(source.url); }, [source]);
  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url); }, [result]);
  const upload = async file => {
    const token = task.start(); setError(''); setBusy(true); setResult(null); setSource(null); setCrop(null);
    try {
      const loaded = await loadImageFromFile(file);
      if (task.current(token)) setSource(loaded); else URL.revokeObjectURL(loaded.url);
    } catch (failure) { if (task.current(token)) setError(failure.message); }
    finally { if (task.current(token)) setBusy(false); }
  };
  const process = async () => {
    const token = task.start(); setError(''); setBusy(true); setResult(null);
    try {
      const output = await createPhotoSheet(source.img, { ...options, cropArea: crop });
      if (task.current(token)) setResult({ ...output, url: URL.createObjectURL(output.jpg) });
    } catch (failure) { if (task.current(token)) setError(failure.message); }
    finally { if (task.current(token)) setBusy(false); }
  };
  const change = (key, value) => { setOptions(previous => ({ ...previous, [key]: value })); setResult(null); if (['widthMm', 'heightMm'].includes(key)) setCrop(null); };
  return <section className="mx-auto max-w-4xl space-y-6 px-4 py-12">
    <Breadcrumbs items={[{label:t('exam'),to:'/exam-tools'},{label:t(slug + '.0')}]} />
    <h1 className="text-3xl font-bold">{heading ? text(heading.en, heading.hi) : text('Passport Photo Maker', 'पासपोर्ट फ़ोटो मेकर')}</h1>
    <p>{intro ? text(intro.en, intro.hi) : text('Custom photo sheets, processed on your device. Example dimensions are not official requirements. Check the issuing authority’s rules before use.', 'आपके डिवाइस पर कस्टम फ़ोटो शीट। उदाहरण के आयाम आधिकारिक आवश्यकताएँ नहीं हैं। उपयोग से पहले संबंधित संस्था के नियम जाँचें।')}</p>
    <FileDropzone disabled={busy} accept="image/jpeg,image/png,image/webp" onFilesSelected={upload} />
    <p>{text('Only if the current notice allows edits, prepare your original in','निर्देशों में संपादन की अनुमति हो तभी उपयोग करें')} <Link className="underline" to="/background-remover">{t('background-remover.0')}</Link>.</p>
    <p className="text-sm">{Math.round(options.widthMm*options.dpi/25.4)} × {Math.round(options.heightMm*options.dpi/25.4)} px · {(options.widthMm/25.4).toFixed(3)} × {(options.heightMm/25.4).toFixed(3)} in</p>
    <fieldset disabled={busy} className="grid min-w-0 gap-4 sm:grid-cols-3">
      {[
        ['widthMm', text('Photo width (mm)', 'फ़ोटो चौड़ाई (मिमी)'), 1, 200],
        ['heightMm', text('Photo height (mm)', 'फ़ोटो ऊँचाई (मिमी)'), 1, 290],
        ['dpi', 'DPI', 72, 600], ['copies', text('Copies', 'प्रतियाँ'), 1, 100],
      ].map(([key, label, min, max]) => <label key={key}>{label}<input className="ff-input mt-1" type="number" min={min} max={max} step={key.includes('Mm') ? '0.1' : '1'} value={options[key]} onChange={event => change(key, Number(event.target.value))} /></label>)}
      <label>{text('Paper', 'कागज़')}<select className="ff-input mt-1" value={options.paper} onChange={event => change('paper', event.target.value)}><option value="a4">A4</option><option value="a5">A5</option><option value="4x6">4×6 inch</option></select></label>
    </fieldset>
    {source && <p className="text-sm">{source.width} × {source.height} px · {source.mimeType} · {formatBytes(source.sizeBytes)} · {text('The face outline is a positioning aid only. It is omitted from downloads.', 'चेहरे की रूपरेखा केवल स्थिति के लिए है। डाउनलोड में यह नहीं दिखेगी।')}</p>}
    {source && <div className="space-y-4"><img src={source.url} alt={text('Original photo', 'मूल फ़ोटो')} className="max-h-64 max-w-full rounded-lg" /><div className="flex flex-wrap gap-3"><button className="ff-btn-secondary" disabled={busy || options.widthMm <= 0 || options.heightMm <= 0} onClick={() => setCropOpen(true)}>{text('Crop and position', 'क्रॉप और स्थिति तय करें')}</button><button className="ff-btn-primary" disabled={busy} onClick={process}>{busy ? text('Processing…', 'प्रोसेस हो रहा है…') : text('Generate sheet', 'शीट बनाएँ')}</button></div></div>}
    <button className="ff-btn-secondary" onClick={() => { task.cancel(); setBusy(false); setSource(null); setResult(null); setSource(null); setCrop(null); setCropOpen(false); setError(''); }}>{text('Reset', 'रीसेट')}</button>
    {error && <p role="alert" className="text-ff-error">{error}</p>}
    {result && <div className="ff-card space-y-4 p-5"><img src={result.url} alt={text('Printable sheet preview', 'प्रिंट शीट प्रीव्यू')} className="max-h-[32rem] max-w-full" /><p>{result.layout.width} × {result.layout.height} px · {formatBytes(result.jpg.size)} · {text("Individual","एक फ़ोटो")} {formatBytes(result.individual.size)} · PDF {formatBytes(result.pdf.size)}</p><div className="flex flex-wrap gap-3">{[['individual', text('Individual JPG', 'एक फ़ोटो JPG'), 'jpg'], ['jpg', text('Sheet JPG', 'शीट JPG'), 'jpg'], ['pdf', text('Sheet PDF', 'शीट PDF'), 'pdf']].map(([key, label, extension]) => <button key={key} className="ff-btn-primary" onClick={() => downloadBlob(result[key], `formfit-${key}.${extension}`)}>{label}</button>)}</div></div>}
    <p className="text-sm text-ff-muted">{text('Print the PDF at actual size (100%), without “fit to page”. JPEG printing needs the chosen paper size set manually. DPI controls pixel density here; JPEG resolution metadata is not set.', 'PDF को वास्तविक आकार (100%) पर प्रिंट करें, “fit to page” के बिना। JPEG के लिए कागज़ का आकार स्वयं चुनें। यहाँ DPI पिक्सेल घनत्व तय करता है; JPEG मेटाडेटा नहीं बदला जाता।')}</p>
    <ToolHelp slug={slug} />
    {cropOpen && source && <ImageCropModal imageUrl={source.url} initialAspect={options.widthMm / options.heightMm} fixedAspect portraitGuide onCancel={() => setCropOpen(false)} onApply={pixels => { setCrop(pixels); setResult(null); setCropOpen(false); }} />}
  </section>;
}
