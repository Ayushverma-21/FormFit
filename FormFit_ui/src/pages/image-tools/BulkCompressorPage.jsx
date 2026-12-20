import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Download, FileArchive, RotateCcw } from '../../components/common/icons';
import FileDropzone from '../../components/common/FileDropzone';
import ToolPageLayout from '../../components/tools/ToolPageLayout';
import useTaskGuard from '../../hooks/useTaskGuard';
import useTrackToolUsage from '../../hooks/useTrackToolUsage';
import { addToast } from '../../store/uiSlice';
import { outputNameFor, withDecodedImage } from '../../utils/batchImageUtils';
import { compressToTargetRange } from '../../utils/compressionUtils';
import { downloadBlob, formatBytes } from '../../utils/imageUtils';
import { createZipBlob } from '../../utils/zipUtils';

const MAX_FILES = 50;
const ACCEPT = 'image/jpeg,image/png,image/webp,image/avif,image/gif,.heic,.heif';

export default function BulkCompressorPage() {
  const dispatch = useDispatch();
  const task = useTaskGuard();
  const trackUsage = useTrackToolUsage('bulk-image-compressor');
  const [items, setItems] = useState([]);
  const [format, setFormat] = useState('image/jpeg');
  const [quality, setQuality] = useState(82);
  const [capKb, setCapKb] = useState('');
  const [busy, setBusy] = useState(false);
  const [zipping, setZipping] = useState(false);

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
    const maxBytes = capKb ? Math.floor(Number(capKb) * 1000) : null;
    if (capKb && (!Number.isFinite(Number(capKb)) || Number(capKb) <= 0)) {
      dispatch(addToast({ type: 'error', message: 'Target KB cap must be greater than zero.' }));
      setBusy(false);
      return;
    }
    const queue = items.filter((item) => item.status !== 'done');
    let retainedBytes = items.reduce((total,item) => total + (item.result?.blob?.size || 0), 0);
    let succeeded = 0;
    for (const item of queue) {
      if (!task.current(token)) return;
      setItems((prev) => prev.map((p) => (p.id === item.id ? { ...p, status: 'processing', error: '' } : p)));
      try {
        const outcome = await withDecodedImage(item.file, async (loaded) => {
          const result = await compressToTargetRange({
            sourceImg: loaded.img,
            mimeType: format,
            initialQuality: quality / 100,
            maxBytes,
          });
          return { ...result, name: outputNameFor(item.file, result.blob?.type || format), sourceBytes: item.file.size };
        });
        if (!task.current(token)) return;
        if (outcome.achievable && (!outcome.blob?.size || outcome.blob.type !== format || (maxBytes !== null && outcome.blob.size > maxBytes))) {
          throw new Error('The encoded file did not match the requested format or size.');
        }
        if (!outcome.achievable) {
          setItems((prev) => prev.map((p) => (p.id === item.id
            ? { ...p, status: 'failed', error: outcome.reason || 'Target could not be reached.', result: null }
            : p)));
        } else {
          if (retainedBytes + outcome.blob.size > 100 * 1024 * 1024) throw new Error('Batch outputs exceed 100 MB. Try fewer images.');
          retainedBytes += outcome.blob.size;
          succeeded++;
          setItems((prev) => prev.map((p) => (p.id === item.id
            ? { ...p, status: 'done', result: outcome }
            : p)));
        }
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
      const entries = items.filter((i) => i.status === 'done' && i.result?.blob)
        .map((i) => ({ name: i.result.name, blob: i.result.blob }));
      const zip = await createZipBlob(entries);
      if (task.current(token)) downloadBlob(zip, 'formfit-bulk-compressed.zip');
    } catch (err) {
      dispatch(addToast({ type: 'error', message: err.message }));
    } finally {
      setZipping(false);
    }
  };

  const doneCount = items.filter((i) => i.status === 'done').length;

  return (
    <ToolPageLayout
      title="Bulk Image Compressor"
      description="Compress multiple images in one batch in your browser and download the verified results individually or as a ZIP archive."
      canonicalPath="/bulk-image-compressor"
      categoryLabel="Image Tools"
      categoryPath="/all-tools?category=image"
      instructions={[
        'Drop up to 50 images into the uploader (JPG, PNG, WebP, AVIF, GIF, or HEIC).',
        'Choose an output format and quality. The optional portal cap uses 1,000 bytes per KB.',
        'Process the batch, review each verified result, then download files individually or all as ZIP.',
      ]}
      faqs={[
        { q: 'Are batch images uploaded anywhere?', a: 'No. Every image is decoded, compressed, and verified locally in your browser. Only verified successes are included in the ZIP.' },
        { q: 'What happens if one file is invalid?', a: 'That file is marked Failed with a reason and the rest of the batch continues. Files that cannot reach a KB cap are also marked Failed with suggestions.' },
      ]}
      relatedSlugs={['image-compressor', 'compress-image-to-kb', 'photo-resizer', 'universal-image-converter']}
    >
      <div className="space-y-5">
        <FileDropzone accept={ACCEPT} multiple disabled={busy || zipping} onFilesSelected={handleFiles}
          title="Drop multiple images here or choose files"
          hint={`Up to ${MAX_FILES} images. Processed sequentially to protect browser memory. You can also paste from your clipboard (Ctrl+V).`} />
        {items.length > 0 && (
          <fieldset onChange={clearOutputs} disabled={busy || zipping} className="ff-card min-w-0 space-y-4 p-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="text-sm text-slate-600 dark:text-slate-300">Output format
                <select aria-label="Output format" className="ff-input mt-1" value={format} onChange={(e) => setFormat(e.target.value)}>
                  <option value="image/jpeg">JPG</option>
                  <option value="image/webp">WebP</option>
                  <option value="image/png">PNG</option>
                </select>
              </label>
              <label className="text-sm text-slate-600 dark:text-slate-300">Cap each file to target KB (optional)
                <input aria-label="Target KB cap" className="ff-input mt-1" type="number" min="1" step="1" value={capKb}
                  onChange={(e) => setCapKb(e.target.value)} placeholder="Leave blank for no cap" />
              </label>
              <div>
                <div className="flex justify-between text-xs text-slate-500"><span>Quality</span><span>{quality}%</span></div>
                <input aria-label="Output quality" type="range" min="10" max="100" value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))} className="mt-2 w-full accent-[#2563EB]" disabled={format === 'image/png'} />
                {format === 'image/png' && <p className="text-xs text-slate-500">PNG is lossless; quality does not change its size.</p>}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={processAll} className="ff-btn-primary" disabled={busy || zipping}>
                {busy ? 'Processing…' : 'Compress batch'}
              </button>
              <button type="button" onClick={downloadZip} className="ff-btn-secondary" disabled={busy || zipping || !doneCount}>
                <FileArchive className="h-4 w-4" /> {zipping ? 'Preparing ZIP…' : `Download all as ZIP (${doneCount})`}
              </button>
              <button type="button" onClick={reset} className="ff-btn-secondary" disabled={zipping}>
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
                  {item.status === 'processing' && 'Processing…'}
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
