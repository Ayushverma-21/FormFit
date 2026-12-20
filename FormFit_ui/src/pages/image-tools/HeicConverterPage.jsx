import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Download, FileArchive, RotateCcw } from '../../components/common/icons';
import FileDropzone from '../../components/common/FileDropzone';
import ToolPageLayout from '../../components/tools/ToolPageLayout';
import useTaskGuard from '../../hooks/useTaskGuard';
import useTrackToolUsage from '../../hooks/useTrackToolUsage';
import { addToast } from '../../store/uiSlice';
import { convertImageFile } from '../../utils/batchImageUtils';
import { fileIsHeic } from '../../utils/heicUtils';
import { downloadBlob, formatBytes } from '../../utils/imageUtils';
import { createZipBlob } from '../../utils/zipUtils';

const MAX_FILES = 50;

export default function HeicConverterPage() {
  const dispatch = useDispatch();
  const task = useTaskGuard();
  const trackUsage = useTrackToolUsage('heic-converter');
  const [items, setItems] = useState([]);
  const [format, setFormat] = useState('image/jpeg');
  const [quality, setQuality] = useState(88);
  const [backgroundColor, setBackgroundColor] = useState('#FFFFFF');
  const [busy, setBusy] = useState(false);

  const clearOutputs = () => {
    setItems(prev => prev.map(({ file, id }) => ({ file, id, status: 'queued', error: '', result: null })));
  };

  const reset = () => {
    task.cancel();
    setItems([]);
    setBusy(false);
  };

  const handleFiles = (fileList) => {
    const files = (Array.isArray(fileList) ? fileList : [fileList]).filter(Boolean);
    if (items.length + files.length > MAX_FILES) {
      dispatch(addToast({ type: 'error', message: `Choose up to ${MAX_FILES} HEIC files per batch.` }));
      return;
    }
    setItems((prev) => [...prev, ...files.map((file) => ({ id: `${Date.now()}-${Math.random()}`, file, status: 'queued', error: '', result: null }))]);
  };

  const processAll = async () => {
    const token = task.start();
    setBusy(true);
    const settings = { targetMime: format, quality: quality / 100, backgroundColor };
    for (const item of items.filter(item => item.status !== 'done')) {
      if (!task.current(token)) return;
      setItems((prev) => prev.map((p) => (p.id === item.id ? { ...p, status: 'processing', error: '' } : p)));
      try {
        if (!(await fileIsHeic(item.file))) throw new Error('This file is not HEIC/HEIF. Choose a .heic or .heif photo.');
        const result = await convertImageFile(item.file, settings);
        if (!task.current(token)) return;
        setItems((prev) => prev.map((p) => (p.id === item.id ? { ...p, status: 'done', result } : p)));
      } catch (err) {
        if (!task.current(token)) return;
        setItems((prev) => prev.map((p) => (p.id === item.id ? { ...p, status: 'failed', error: err.message } : p)));
      }
    }
    if (task.current(token)) {
      setBusy(false);
      trackUsage(true);
    }
  };

  const downloadZip = async () => {
    try {
      const entries = items.filter((i) => i.status === 'done').map((i) => ({ name: i.result.name, blob: i.result.blob }));
      const zip = await createZipBlob(entries);
      downloadBlob(zip, 'formfit-heic-converted.zip');
    } catch (err) {
      dispatch(addToast({ type: 'error', message: err.message }));
    }
  };

  const doneCount = items.filter((i) => i.status === 'done').length;

  return (
    <ToolPageLayout
      title="HEIC Converter"
      description="Convert iPhone HEIC/HEIF photos to JPG, PNG, or WebP locally in your browser, individually or in batches."
      canonicalPath="/heic-converter"
      categoryLabel="Image Tools"
      categoryPath="/all-tools?category=image"
      instructions={[
        'Choose an output format and quality. JPG (85–90) suits portals and sharing; PNG is lossless; WebP is smaller for websites.',
        'Drop one or up to 50 HEIC/HEIF photos. Decoding runs on your device and can take a few seconds per large photo.',
        'Download each verified file or export all converted photos as a ZIP.',
      ]}
      faqs={[
        { q: 'Are my HEIC photos uploaded to a server?', a: 'No. Decoding, conversion, and ZIP packaging all run locally in your browser; your photos never leave your device.' },
        { q: 'Why does conversion take a while?', a: 'Most browsers cannot decode HEIC natively, so the photo is decoded with a local software codec on your device. Larger photos take longer.' },
      ]}
      relatedSlugs={['universal-image-converter', 'jpg-to-webp', 'png-to-jpg', 'bulk-image-compressor']}
    >
      <div className="space-y-5">
        <FileDropzone accept=".heic,.heif,image/heic,image/heif" multiple disabled={busy} onFilesSelected={handleFiles}
          title="Drop HEIC images here or choose files to convert"
          hint={`Up to ${MAX_FILES} HEIC/HEIF files. Converted and verified locally in your browser.`} />
        {items.length > 0 && (
          <fieldset onChange={clearOutputs} disabled={busy} className="ff-card min-w-0 space-y-4 p-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="text-sm text-slate-600 dark:text-slate-300">Output format
                <select aria-label="Output format" className="ff-input mt-1" value={format} onChange={(e) => setFormat(e.target.value)}>
                  <option value="image/jpeg">JPG</option>
                  <option value="image/png">PNG</option>
                  <option value="image/webp">WebP</option>
                </select>
              </label>
              <label className="text-sm text-slate-600 dark:text-slate-300">Quality ({quality}%)
                <input aria-label="Output quality" type="range" min="10" max="100" value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))} className="mt-2 w-full accent-[#2563EB]" disabled={format === 'image/png'} />
              </label>
              {format === 'image/jpeg' && (
                <label className="text-sm text-slate-600 dark:text-slate-300">Background for transparent areas
                  <input aria-label="Background color" type="color" value={backgroundColor}
                    onChange={(e) => setBackgroundColor(e.target.value)} className="mt-1 block h-9 w-16 cursor-pointer rounded border border-slate-300" />
                </label>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={processAll} className="ff-btn-primary" disabled={busy}>
                {busy ? 'Converting…' : 'Convert HEIC batch'}
              </button>
              <button type="button" onClick={downloadZip} className="ff-btn-secondary" disabled={busy || !doneCount}>
                <FileArchive className="h-4 w-4" /> Download all as ZIP ({doneCount})
              </button>
              <button type="button" onClick={reset} className="ff-btn-secondary" disabled={busy}>
                <RotateCcw className="h-4 w-4" /> Reset
              </button>
            </div>
          </fieldset>
        )}
        {items.length > 0 && (
          <ul className="space-y-2">
            {items.map((item) => (
              <li key={item.id} className="ff-card flex flex-wrap items-center gap-3 p-3 text-sm">
                <span className="min-w-0 flex-1 truncate font-medium text-slate-900 dark:text-white">{item.file.name}</span>
                <span className="text-xs text-slate-500">
                  {item.status === 'done' && `${formatBytes(item.result.sourceBytes)} → ${formatBytes(item.result.blob.size)} · ${item.result.width}×${item.result.height} px`}
                  {item.status === 'processing' && 'Converting…'}
                  {item.status === 'queued' && 'Queued'}
                  {item.status === 'failed' && 'Failed'}
                </span>
                {item.status === 'done' && (
                  <button type="button" className="ff-btn-secondary px-3 py-1.5 text-xs"
                    onClick={() => downloadBlob(item.result.blob, item.result.name)}>
                    <Download className="h-3.5 w-3.5" /> Download
                  </button>
                )}
                {item.status === 'failed' && <span role="alert" className="w-full text-xs text-red-600 dark:text-red-400">{item.error}</span>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </ToolPageLayout>
  );
}
