import { useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Download, RefreshCw, RotateCcw } from '../../components/common/icons';
import FileDropzone from '../../components/common/FileDropzone';
import useTaskGuard from '../../hooks/useTaskGuard';
import ToolPageLayout from '../../components/tools/ToolPageLayout';
import { addToast } from '../../store/uiSlice';
import {
  canvasToBlob,
  extensionForMime,
  formatBytes,
  loadImageFromFile,
  renderImageToCanvas,
} from '../../utils/imageUtils';

export default function FormatConverterPage({
  slug = 'jpg-to-png',
  title = 'JPG to PNG Converter',
  description = 'Convert images cleanly between JPG, PNG, and WebP formats in your browser.',
  canonicalPath = '/jpg-to-png',
  targetMime = 'image/png',
  accept = 'image/jpeg,image/jpg,image/png,image/webp',
}) {
  const dispatch = useDispatch();
  const task = useTaskGuard();

  const [source, setSource] = useState(null);
  const [quality, setQuality] = useState(92);
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const previousSettings = useRef({ targetMime, quality, bgColor });
  useEffect(() => {
    // A file can already be decoding when the first passive effect runs.
    const previous = previousSettings.current;
    if (previous.targetMime === targetMime && previous.quality === quality && previous.bgColor === bgColor) return;
    previousSettings.current = { targetMime, quality, bgColor };
    task.cancel();
    setBusy(false);
    setResult(null);
  }, [targetMime, quality, bgColor]);

  useEffect(() => () => source?.url && URL.revokeObjectURL(source.url), [source]);
  useEffect(() => () => result?.url && URL.revokeObjectURL(result.url), [result]);

  const handleFile = async (file) => {
    const token = task.start();
    try {
      const loaded = await loadImageFromFile(file);
      if (!task.current(token)) { URL.revokeObjectURL(loaded.url); return; }
      if (!accept.split(',').includes(loaded.mimeType)) {
        URL.revokeObjectURL(loaded.url);
        throw new Error('Choose an image matching the input format for this converter.');
      }
      setSource(loaded);
      setResult(null);
    } catch (err) {
      if (!task.current(token)) return;
      dispatch(addToast({ type: 'error', message: err.message }));
    }
  };

  const handleConvert = async () => {
    if (!source) return;
    const token = task.start();
    setBusy(true); setResult(null);
    let canvas;
    try {
      canvas = renderImageToCanvas(source.img, {
        backgroundColor: targetMime === 'image/jpeg' ? bgColor : null,
      });
      const blob = await canvasToBlob(canvas, targetMime, quality / 100);
      if (!task.current(token)) return;
      setResult({
        blob,
        url: URL.createObjectURL(blob),
        width: canvas.width,
        height: canvas.height,
      });
      dispatch(addToast({ type: 'success', message: `Converted to ${extensionForMime(targetMime).toUpperCase()}!` }));
    } catch (err) {
      if (!task.current(token)) return;
      dispatch(addToast({ type: 'error', message: err.message }));
    } finally {
      if (canvas) canvas.width = canvas.height = 1;
      if (task.current(token)) setBusy(false);
    }
  };

  const targetExt = extensionForMime(targetMime).toUpperCase();

  return (
    <ToolPageLayout
      title={title}
      description={description}
      canonicalPath={canonicalPath}
      categoryLabel="Image Tools"
      categoryPath="/all-tools?category=image"
      relatedSlugs={['jpg-to-png', 'png-to-jpg', 'webp-to-jpg', 'jpg-to-webp', 'png-to-webp']}
    >
      {!source ? (
        <FileDropzone accept={accept} onFilesSelected={handleFile} />
      ) : (
        <div className="space-y-5">
          <fieldset disabled={busy} className="ff-card min-w-0 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm">
                <span className="font-semibold text-slate-900 dark:text-ff-heading">{source.name}</span>
                <span className="ml-2 text-xs text-slate-500 dark:text-ff-muted">
                  {source.width}×{source.height} px • {formatBytes(source.sizeBytes)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  task.cancel();
                  setSource(null);
                  setResult(null);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#DC2626] dark:text-ff-error dark:hover:text-ff-error"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>

            {targetMime !== 'image/png' && (
              <div>
                <div className="flex justify-between text-xs text-slate-500 dark:text-ff-muted">
                  <span>{targetExt} Quality</span>
                  <span>{quality}%</span>
                </div>
                <input
                  type="range"
                  aria-label="Output quality"
                  min="15"
                  max="100"
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="mt-1 w-full accent-[#2563EB] dark:accent-ff-accent"
                />
              </div>
            )}

            {targetMime === 'image/jpeg' && (
              <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-ff-heading">
                <span>Transparent area background fill:</span>
                <input
                  type="color"
                  aria-label="Background color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="h-7 w-10 cursor-pointer rounded border border-slate-300 dark:border-ff-border"
                />
              </div>
            )}

            <button type="button" onClick={handleConvert} className="ff-btn-primary">
              <RefreshCw className="h-4 w-4" />
              <span>Convert to {targetExt}</span>
            </button>
          </fieldset>

          {result && (
            <div className="ff-card p-5">
              <div className="mb-3 flex justify-between text-xs font-semibold text-slate-500 dark:text-ff-muted">
                <span>Converted {targetExt}</span>
                <span className="text-[#16A34A] dark:text-ff-success">
                  {result.width}×{result.height} px • {formatBytes(result.blob.size)}
                </span>
              </div>
              <img src={result.url} alt="Converted result" className="mx-auto max-h-64 rounded-lg" />
              <a
                href={result.url}
                download={`${source.name.replace(/\.[^.]+$/, '')}.${extensionForMime(result.blob.type)}`}
                className="ff-btn-primary mt-4 w-full"
              >
                <Download className="h-4 w-4" />
                <span>Download {targetExt} ({formatBytes(result.blob.size)})</span>
              </a>
            </div>
          )}
        </div>
      )}
    </ToolPageLayout>
  );
}
