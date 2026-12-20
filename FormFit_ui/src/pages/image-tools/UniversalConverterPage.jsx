import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Download, FileArchive, RotateCcw } from '../../components/common/icons';
import FileDropzone from '../../components/common/FileDropzone';
import ToolPageLayout from '../../components/tools/ToolPageLayout';
import useTaskGuard from '../../hooks/useTaskGuard';
import useTrackToolUsage from '../../hooks/useTrackToolUsage';
import { addToast } from '../../store/uiSlice';
import { convertImageFile } from '../../utils/batchImageUtils';
import { canvasToBlob, downloadBlob, formatBytes } from '../../utils/imageUtils';
import { createZipBlob } from '../../utils/zipUtils';

const MAX_FILES = 50;
const ACCEPT = 'image/jpeg,image/png,image/webp,image/avif,image/gif,.heic,.heif';

export default function UniversalConverterPage() {
  const dispatch = useDispatch();
  const task = useTaskGuard();
  const trackUsage = useTrackToolUsage('universal-image-converter');
  const [items, setItems] = useState([]);
  const [format, setFormat] = useState('image/jpeg');
  const [quality, setQuality] = useState(88);
  const [backgroundColor, setBackgroundColor] = useState('#FFFFFF');
  const [zipping, setZipping] = useState(false);
  const [busy, setBusy] = useState(false);

  const [canEncodeAvif, setCanEncodeAvif] = useState(false);
  useEffect(() => {
    let active = true;
    const probe = document.createElement('canvas');
    probe.width = probe.height = 16;
    // canvasToBlob checks MIME, signature, dimensions and a decode round trip.
    canvasToBlob(probe, 'image/avif').then(() => {
      if (active) setCanEncodeAvif(true);
    }).catch(() => { /* Keep AVIF hidden if encoding or verification failed. */ });
    return () => { active = false; };
  }, []);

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
      dispatch(addToast({ type: 'error', message: `Choose up to ${MAX_FILES} images per batch.` }));
      return;
    }
    setItems((prev) => [...prev, ...files.map((file) => ({ id: `${Date.now()}-${Math.random()}`, file, status: 'queued', error: '', result: null }))]);
  };

  const processAll = async () => {
    const token = task.start();
    setBusy(true);
    const queue = items.filter((item) => item.status !== 'done');
    // Snapshot settings so changing them mid-batch cannot mix formats.
    const settings = { targetMime: format, quality: quality / 100, backgroundColor };
    let retainedBytes = items.reduce((total,item) => total + (item.result?.blob?.size || 0), 0);
    let succeeded = 0;
    for (const item of queue) {
      if (!task.current(token)) return;
      setItems((prev) => prev.map((p) => (p.id === item.id ? { ...p, status: 'processing', error: '' } : p)));
      try {
        const result = await convertImageFile(item.file, settings);
        if (retainedBytes + result.blob.size > 100 * 1024 * 1024) throw new Error('Batch outputs exceed 100 MB. Try fewer images.');
        retainedBytes += result.blob.size;
        succeeded++;
        if (!task.current(token)) return;
        setItems((prev) => prev.map((p) => (p.id === item.id ? { ...p, status: 'done', result } : p)));
      } catch (err) {
        if (!task.current(token)) return;
        setItems((prev) => prev.map((p) => (p.id === item.id ? { ...p, status: 'failed', error: err.message } : p)));
      }
    }
    if (task.current(token)) {
      setBusy(false);
      trackUsage(succeeded === queue.length && succeeded > 0);
    }
  };

  const downloadZip = async () => {
    const token = task.start();
    setZipping(true);
    try {
      const entries = items.filter((i) => i.status === 'done').map((i) => ({ name: i.result.name, blob: i.result.blob }));
      const zip = await createZipBlob(entries);
      if (task.current(token)) downloadBlob(zip, 'formfit-converted.zip');
    } catch (err) {
      dispatch(addToast({ type: 'error', message: err.message }));
    } finally { if (task.current(token)) setZipping(false); }
  };

  const doneCount = items.filter((i) => i.status === 'done').length;

  return (
    <ToolPageLayout
      title="Universal Image Converter"
      description="Convert JPG, PNG, WebP, AVIF, GIF, and HEIC images to JPG, PNG, or WebP in single or batch mode, locally in your browser."
      canonicalPath="/universal-image-converter"
      categoryLabel="Image Tools"
      categoryPath="/all-tools?category=image"
      instructions={[
        'Pick a target format (JPG for photos and portals, PNG for lossless graphics with transparency, WebP for smaller web images).',
        'Drop one or up to 50 images. Animated GIFs and WebPs export their first frame.',
        'Download each verified file or export the whole batch as a ZIP.',
      ]}
      faqs={[
        { q: 'Which format should I choose?', a: 'JPG is the most compatible for photos and application portals. PNG is lossless and keeps transparency but produces larger files. WebP is usually much smaller than JPG at similar quality for websites.' },
        { q: 'What happens to transparency when converting to JPG?', a: 'JPG has no transparency, so transparent areas are filled with the background color you choose in Settings.' },
      ]}
      relatedSlugs={['jpg-to-png', 'png-to-jpg', 'jpg-to-webp', 'heic-converter', 'bulk-image-compressor']}
    >
      <div className="space-y-5">
        <FileDropzone accept={ACCEPT} multiple disabled={busy || zipping} onFilesSelected={handleFiles}
          title="Drop images here or choose files to convert"
          hint={`Up to ${MAX_FILES} files. Converted and verified locally in your browser. You can also paste (Ctrl+V).`} />
        {items.length > 0 && (
          <fieldset onChange={clearOutputs} disabled={busy || zipping} className="ff-card min-w-0 space-y-4 p-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="text-sm text-slate-600 dark:text-slate-300">Output format
                <select aria-label="Output format" className="ff-input mt-1" value={format} onChange={(e) => setFormat(e.target.value)}>
                  <option value="image/jpeg">JPG</option>
                  <option value="image/png">PNG</option>
                  <option value="image/webp">WebP</option>
                  {canEncodeAvif && <option value="image/avif">AVIF</option>}
                </select>
              </label>
              <label className="text-sm text-slate-600 dark:text-slate-300">Quality ({quality}%)
                <input aria-label="Output quality" type="range" min="10" max="100" value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))} className="mt-2 w-full accent-[#2563EB]" disabled={format === 'image/png'} />
                {format === 'image/png' && <span className="block text-xs text-slate-500">Lossless; quality is ignored.</span>}
              </label>
              {format === 'image/jpeg' && (
                <label className="text-sm text-slate-600 dark:text-slate-300">Transparent-area background
                  <input aria-label="Background color" type="color" value={backgroundColor}
                    onChange={(e) => setBackgroundColor(e.target.value)} className="mt-1 block h-9 w-16 cursor-pointer rounded border border-slate-300" />
                </label>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={processAll} className="ff-btn-primary" disabled={busy}>
                {busy ? 'Converting…' : 'Convert batch'}
              </button>
              <button type="button" onClick={downloadZip} className="ff-btn-secondary" disabled={busy || !doneCount}>
                <FileArchive className="h-4 w-4" /> Download all as ZIP ({doneCount})
              </button>
              <button type="button" onClick={reset} className="ff-btn-secondary">
                <RotateCcw className="h-4 w-4" /> Reset
              </button>
            </div>
          </fieldset>
        )}
        {busy && <div className="flex items-center gap-3">
          <progress aria-label="Batch progress" value={items.filter(item => ['done','failed'].includes(item.status)).length} max={items.length} />
          <button type="button" className="ff-btn-secondary" onClick={reset}>Cancel</button>
        </div>}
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
