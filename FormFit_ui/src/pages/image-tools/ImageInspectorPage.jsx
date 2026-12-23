import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import FileDropzone from '../../components/common/FileDropzone';
import useTaskGuard from '../../hooks/useTaskGuard';
import { canvasToBlob, downloadBlob, formatBytes, loadImageFromFile, renderImageToCanvas } from '../../utils/imageUtils';

const TITLES = {
  dimensions: ['Image Dimension Checker', 'इमेज आयाम जाँचें'],
  size: ['Image File Size Checker', 'इमेज फ़ाइल साइज़ जाँचें'],
  base64: ['Image to Base64', 'इमेज से Base64'],
  monochrome: ['Black and White Converter', 'ब्लैक एंड व्हाइट कन्वर्टर'],
  metadata: ['EXIF Metadata Remover', 'EXIF मेटाडेटा हटाएँ'],
};

export default function ImageInspectorPage({ mode = 'dimensions' }) {
  const { i18n } = useTranslation();
  const text = (en, hi) => i18n.resolvedLanguage === 'hi' ? hi : en;
  const task = useTaskGuard();
  const [source, setSource] = useState(null), [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  const [threshold, setThreshold] = useState(128), [result, setResult] = useState(null);
  useEffect(() => () => { if (source) URL.revokeObjectURL(source.url); }, [source]);
  useEffect(() => () => { if (result?.url) URL.revokeObjectURL(result.url); }, [result]);
  const upload = async value => {
    const token = task.start(); setBusy(true); setError(''); setResult(null);
    try {
      if (mode === 'base64' && value.size > 5 * 1024 * 1024) throw new Error(text('Base64 input is limited to 5 MB to protect browser memory.', 'ब्राउज़र मेमोरी की सुरक्षा के लिए Base64 इनपुट की सीमा 5 MB है।'));
      const loaded = await loadImageFromFile(value);
      if (task.current(token)) { setSource(loaded); setFile(value); } else URL.revokeObjectURL(loaded.url);
    } catch (failure) { if (task.current(token)) setError(failure.message); }
    finally { if (task.current(token)) setBusy(false); }
  };
  const process = async () => {
    const token = task.start(); setBusy(true); setError(''); setResult(null);
    let canvas;
    try {
      if (mode === 'base64') {
        const data = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(new Error(text('Unable to read the file.', 'फ़ाइल पढ़ी नहीं जा सकी।')));
          reader.readAsDataURL(file);
        });
        // Normalize the prefix to the inspected format, never trust the file's declared MIME.
        const value = `data:${source.mimeType};base64,${data.split(',')[1]}`;
        if (task.current(token)) setResult({ text: value, blob: new Blob([value], { type: 'text/plain' }) });
      } else {
        canvas = renderImageToCanvas(source.img, { bwThreshold: mode === 'monochrome' ? threshold : null });
        const blob = await canvasToBlob(canvas, 'image/png');
        if (task.current(token)) setResult({ blob, url: URL.createObjectURL(blob) });
      }
    } catch (failure) { if (task.current(token)) setError(failure.message); }
    finally { if (canvas) canvas.width = canvas.height = 1; if (task.current(token)) setBusy(false); }
  };
  return <section className="mx-auto max-w-4xl space-y-6 px-4 py-12">
    <h1 className="text-3xl font-bold">{TITLES[mode][i18n.resolvedLanguage === 'hi' ? 1 : 0]}</h1>
    <p>{text('Your image stays on this device. Upload JPG, PNG or WebP.', 'आपकी इमेज इसी डिवाइस पर रहती है। JPG, PNG या WebP अपलोड करें।')}</p>
    <FileDropzone disabled={busy} accept="image/jpeg,image/png,image/webp" onFilesSelected={upload} />
    {source && <div className="ff-card space-y-4 p-5"><img src={source.url} alt={text('Original image', 'मूल इमेज')} className="max-h-72 max-w-full" /><dl className="grid grid-cols-2 gap-2"><dt>{text('Dimensions', 'आयाम')}</dt><dd>{source.width} × {source.height} px</dd><dt>{text('Actual size', 'वास्तविक साइज़')}</dt><dd>{source.sizeBytes.toLocaleString()} B ({formatBytes(source.sizeBytes)})</dd><dt>{text('Detected format', 'पहचाना गया फ़ॉर्मेट')}</dt><dd>{source.mimeType}</dd></dl></div>}
    {mode === 'monochrome' && <label className="block">{text('Threshold', 'थ्रेशोल्ड')}: {threshold}<input className="block w-full" disabled={busy} type="range" min="0" max="255" value={threshold} onChange={event => { setThreshold(Number(event.target.value)); setResult(null); }} /></label>}
    {mode === 'metadata' && <p>{text('This creates a fresh PNG from decoded pixels without copying the original EXIF data. The file may become larger and color appearance may change. Visible names or document details in the picture are not removed.', 'मूल EXIF डेटा कॉपी किए बिना पिक्सेल से नई PNG बनती है। फ़ाइल बड़ी हो सकती है और रंग बदल सकते हैं। तस्वीर में दिखाई देने वाले नाम या दस्तावेज़ की जानकारी नहीं हटती।')}</p>}
    {source && ['base64', 'monochrome', 'metadata'].includes(mode) && <button className="ff-btn-primary" disabled={busy} onClick={process}>{busy ? text('Processing…', 'प्रोसेस हो रहा है…') : text('Process', 'प्रोसेस करें')}</button>}
    <button className="ff-btn-secondary" onClick={() => { task.cancel(); setSource(null); setFile(null); setResult(null); setError(''); setBusy(false); }}>{text('Reset', 'रीसेट')}</button>
    {error && <p role="alert" className="text-red-600 dark:text-ff-error">{error}</p>}
    {result && <div className="ff-card space-y-4 p-5">{result.url && <img src={result.url} alt={text('Processed image', 'प्रोसेस की गई इमेज')} className="max-h-72 max-w-full" />}{result.text && <label className="block">Base64<textarea className="ff-input mt-2 h-48 break-all" readOnly value={result.text} /></label>}<p>{formatBytes(result.blob.size)}</p><button className="ff-btn-primary" onClick={() => downloadBlob(result.blob, `formfit-${mode}.${mode === 'base64' ? 'txt' : 'png'}`)}>{text('Download', 'डाउनलोड')}</button></div>}
  </section>;
}
