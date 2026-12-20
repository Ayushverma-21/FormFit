import { useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Download, RotateCcw } from '../../components/common/icons';
import FileDropzone from '../../components/common/FileDropzone';
import ToolPageLayout from '../../components/tools/ToolPageLayout';
import useTaskGuard from '../../hooks/useTaskGuard';
import useTrackToolUsage from '../../hooks/useTrackToolUsage';
import { addToast } from '../../store/uiSlice';
import { canvasToBlob, downloadBlob, extensionForMime, formatBytes, loadImageFromFile, renderImageToCanvas } from '../../utils/imageUtils';

const ACCEPT = 'image/jpeg,image/png,image/webp,image/avif,image/gif,.heic,.heif';
const NEUTRAL = { brightness: 0, contrast: 0, saturation: 0, exposure: 0, warmth: 0, sharpness: 0 };

const SLIDERS = [
  { key: 'brightness', label: 'Brightness', min: -100, max: 100, step: 1, unit: '%' },
  { key: 'contrast', label: 'Contrast', min: -100, max: 100, step: 1, unit: '%' },
  { key: 'saturation', label: 'Saturation', min: -100, max: 100, step: 1, unit: '%' },
  { key: 'exposure', label: 'Exposure', min: -2, max: 2, step: 0.1, unit: ' EV' },
  { key: 'warmth', label: 'Warmth', min: -100, max: 100, step: 1, unit: '%' },
  { key: 'sharpness', label: 'Sharpness', min: 0, max: 100, step: 1, unit: '%' },
];

function toRenderOptions(adj) {
  return {
    brightness: 100 + adj.brightness,
    contrast: 100 + adj.contrast,
    saturation: Math.min(200, Math.max(0, 100 + adj.saturation)),
    exposure: adj.exposure,
    warmth: adj.warmth,
    sharpness: adj.sharpness,
  };
}

export default function PhotoAdjusterPage() {
  const dispatch = useDispatch();
  const task = useTaskGuard();
  const previewTimer = useRef(null);
  const trackUsage = useTrackToolUsage('photo-adjuster');
  const [source, setSource] = useState(null);
  const [adj, setAdj] = useState(NEUTRAL);
  const [format, setFormat] = useState('image/jpeg');
  const [quality, setQuality] = useState(90);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [showOriginal, setShowOriginal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => () => { if (source?.url) URL.revokeObjectURL(source.url); }, [source]);
  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);
  useEffect(() => () => clearTimeout(previewTimer.current), []);

  const reset = () => {
    task.cancel();
    clearTimeout(previewTimer.current);
    setSource(null);
    setAdj(NEUTRAL);
    setShowOriginal(false);
    setPreviewUrl(null);
    setBusy(false);
  };

  const handleFile = async (file) => {
    const token = task.start();
    try {
      let working = file;
      const { fileIsHeic, decodeHeicToPng } = await import('../../utils/heicUtils');
      if (await fileIsHeic(file)) {
        const png = await decodeHeicToPng(file);
        working = new File([png], 'photo.png', { type: 'image/png' });
      }
      const loaded = await loadImageFromFile(working);
      if (!task.current(token)) { URL.revokeObjectURL(loaded.url); return; }
      setSource({ ...loaded, name: file.name });
      setAdj(NEUTRAL);
      setPreviewUrl(null);
    } catch (err) {
      if (task.current(token)) dispatch(addToast({ type: 'error', message: err.message }));
    }
  };

  // Debounced preview through the same pixel pipeline used for export.
  useEffect(() => {
    if (!source) return undefined;
    clearTimeout(previewTimer.current);
    previewTimer.current = setTimeout(async () => {
      const token = task.start();
      setBusy(true);
      let canvas;
      try {
        canvas = renderImageToCanvas(source.img, toRenderOptions(adj));
        const blob = await canvasToBlob(canvas, 'image/jpeg', 0.85);
        if (!task.current(token)) return;
        setPreviewUrl(URL.createObjectURL(blob));
      } catch (err) {
        if (task.current(token)) dispatch(addToast({ type: 'error', message: err.message }));
      } finally {
        if (canvas) canvas.width = canvas.height = 1;
        if (task.current(token)) setBusy(false);
      }
    }, 220);
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source, adj]);

  const exportFull = async () => {
    if (!source) return;
    const token = task.start();
    setExporting(true);
    let canvas;
    try {
      canvas = renderImageToCanvas(source.img, {
        ...toRenderOptions(adj),
        backgroundColor: format === 'image/jpeg' ? '#FFFFFF' : null,
      });
      const blob = await canvasToBlob(canvas, format, quality / 100);
      if (!task.current(token)) return;
      downloadBlob(blob, `${source.name.replace(/\.[^.]+$/, '')}-adjusted.${extensionForMime(format)}`);
      trackUsage(true);
    } catch (err) {
      if (task.current(token)) {
        trackUsage(false);
        dispatch(addToast({ type: 'error', message: err.message }));
      }
    } finally {
      if (canvas) canvas.width = canvas.height = 1;
      if (task.current(token)) setExporting(false);
    }
  };

  return (
    <ToolPageLayout
      title="Photo Adjuster"
      description="Adjust brightness, contrast, saturation, exposure, warmth, and sharpness locally. The preview and the download use the same pixel pipeline."
      canonicalPath="/photo-adjuster"
      categoryLabel="Image Tools"
      categoryPath="/all-tools?category=image"
      instructions={[
        'Upload a photo (JPG, PNG, WebP, AVIF, GIF, or HEIC).',
        'Move the sliders; the preview updates through the same adjustment pipeline as the export.',
        'Toggle “Show original” to compare, then download at full resolution.',
      ]}
      faqs={[
        { q: 'Does the preview match the download?', a: 'Yes. Both run the exact same adjustment pipeline; only the encoding quality and preview compression differ.' },
        { q: 'Can I reset the adjustments?', a: 'Use Reset adjustments to return every slider to neutral without re-uploading your photo.' },
      ]}
      relatedSlugs={['rotate-and-flip-image', 'image-watermark', 'signature-resizer', 'image-compressor']}
    >
      {!source ? (
        <FileDropzone accept={ACCEPT} onFilesSelected={handleFile}
          title="Drop an image here or choose a file"
          hint="Supports JPG, PNG, WebP, AVIF, GIF, and HEIC. Runs locally in your browser. You can also paste (Ctrl+V)." />
      ) : (
        <div className="space-y-5">
          <fieldset disabled={exporting} className="ff-card min-w-0 space-y-4 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
              <span><span className="font-semibold text-slate-900 dark:text-white">{source.name}</span>
                <span className="ml-2 text-xs text-slate-500">{source.width}×{source.height} px · {formatBytes(source.sizeBytes)}</span></span>
              <button type="button" onClick={reset} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#DC2626]">
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {SLIDERS.map(({ key, label, min, max, step, unit }) => (
                <label key={key} className="text-sm text-slate-600 dark:text-slate-300">
                  <span className="flex justify-between"><span>{label}</span><span>{key === 'exposure' ? `${Number(adj[key]).toFixed(1)} EV` : `${adj[key]}${unit}`}</span></span>
                  <input aria-label={label} type="range" min={min} max={max} step={step} value={adj[key]}
                    onChange={(e) => setAdj((prev) => ({ ...prev, [key]: Number(e.target.value) }))}
                    className="mt-1 w-full accent-[#2563EB]" />
                </label>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" className="ff-btn-secondary px-3 py-2 text-xs" onClick={() => setAdj(NEUTRAL)}>
                Reset adjustments
              </button>
              <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                <input type="checkbox" checked={showOriginal} onChange={(e) => setShowOriginal(e.target.checked)} />
                Show original
              </label>
              <label className="text-sm text-slate-600 dark:text-slate-300">Format
                <select aria-label="Output format" className="ml-2 ff-input inline-block w-28" value={format} onChange={(e) => setFormat(e.target.value)}>
                  <option value="image/jpeg">JPG</option>
                  <option value="image/png">PNG</option>
                  <option value="image/webp">WebP</option>
                </select>
              </label>
              <label className="text-sm text-slate-600 dark:text-slate-300">Quality ({quality}%)
                <input aria-label="Output quality" type="range" min="10" max="100" value={quality} disabled={format === 'image/png'}
                  onChange={(e) => setQuality(Number(e.target.value))} className="ml-2 w-32 accent-[#2563EB]" />
              </label>
            </div>
          </fieldset>

          <div className="ff-card p-5">
            <div className="mb-3 flex justify-between text-xs font-semibold text-slate-500">
              <span>{busy ? 'Updating preview…' : showOriginal ? 'Original' : 'Adjusted preview'}</span>
              <span>{source.width}×{source.height} px</span>
            </div>
            <div className="flex h-80 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800">
              <img src={showOriginal || !previewUrl ? source.url : previewUrl} alt="Adjustment preview"
                className="max-h-full max-w-full object-contain" />
            </div>
            <button type="button" onClick={exportFull} className="ff-btn-primary mt-4 w-full" disabled={exporting}>
              <Download className="h-4 w-4" /> {exporting ? 'Exporting…' : 'Download full resolution'}
            </button>
          </div>
        </div>
      )}
    </ToolPageLayout>
  );
}
