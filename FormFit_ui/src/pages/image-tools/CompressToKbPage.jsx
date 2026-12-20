import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Download, RotateCcw } from '../../components/common/icons';
import FileDropzone from '../../components/common/FileDropzone';
import { fileSizeTools } from '../../features/foundation/catalog';
import ImageComparison from '../../components/tools/ImageComparison';
import ToolPageLayout from '../../components/tools/ToolPageLayout';
import useTaskGuard from '../../hooks/useTaskGuard';
import useTrackToolUsage from '../../hooks/useTrackToolUsage';
import { addToast } from '../../store/uiSlice';
import { compressToExactKb } from '../../utils/compressionUtils';
import { downloadBlob, extensionForMime, formatBytes, loadImageFromFile } from '../../utils/imageUtils';

const PRESETS_KB = fileSizeTools.filter(tool => tool.kb < 1024).map(tool => tool.kb);
const ACCEPT = 'image/jpeg,image/png,image/webp,image/avif,image/gif,.heic,.heif';

export default function CompressToKbPage() {
  const dispatch = useDispatch();
  const task = useTaskGuard();
  const trackUsage = useTrackToolUsage('compress-image-to-kb');
  const [source, setSource] = useState(null);
  const [maxKb, setMaxKb] = useState('50');
  const [minKb, setMinKb] = useState('');
  const [allowReduction, setAllowReduction] = useState(false);
  const [format, setFormat] = useState('image/jpeg');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => () => { if (source?.url) URL.revokeObjectURL(source.url); }, [source]);
  useEffect(() => () => { if (result?.url) URL.revokeObjectURL(result.url); }, [result]);

  const reset = () => {
    task.cancel();
    setBusy(false);
    setSource(null);
    setResult(null);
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
      setSource({ ...loaded, name: file.name, sizeBytes: file.size, inputType: file.type || loaded.mimeType });
      setResult(null);
    } catch (err) {
      if (task.current(token)) dispatch(addToast({ type: 'error', message: err.message }));
    }
  };

  const process = async () => {
    if (!source) return;
    const token = task.start();
    setBusy(true);
    setResult(null);
    try {
      if (!maxKb.trim()) throw new Error('Enter a maximum size in KB.');
      const outcome = await compressToExactKb({
        sourceImg: source.img,
        mimeType: format,
        minKb: minKb === '' ? 0 : Number(minKb),
        maxKb: maxKb === '' ? null : Number(maxKb),
        allowDimensionReduction: allowReduction && format !== 'image/png',
      });
      if (!task.current(token)) return;
      if (outcome.achievable && (!outcome.blob?.size || outcome.blob.type !== format ||
          outcome.blob.size > Math.floor(Number(maxKb) * 1000) || outcome.blob.size < Math.ceil(Number(minKb) * 1024))) {
        throw new Error('The encoded file did not match the requested format or byte range.');
      }
      setResult(outcome.achievable ? { ...outcome, url: URL.createObjectURL(outcome.blob) } : outcome);
      trackUsage(!!outcome.achievable);
      if (!outcome.achievable) {
        dispatch(addToast({ type: 'error', message: outcome.reason || 'Target size could not be reached.' }));
      }
    } catch (err) {
      if (task.current(token)) dispatch(addToast({ type: 'error', message: err.message }));
    } finally {
      if (task.current(token)) setBusy(false);
    }
  };

  const outputName = source
    ? `${source.name.replace(/\.[^.]+$/, '')}-${maxKb || 'custom'}kb.${extensionForMime(format)}`
    : 'compressed.jpg';

  return (
    <ToolPageLayout
      title="Compress Image to Exact KB"
      description="Compress an image to 20 KB, 50 KB, 100 KB, or any custom KB limit, verified against the actual encoded bytes."
      canonicalPath="/compress-image-to-kb"
      categoryLabel="Image Tools"
      categoryPath="/all-tools?category=image"
      instructions={[
        'Pick a preset (20, 50, 100, 200, or 500 KB) or enter a custom maximum. Optionally set a minimum so the file also passes lower-bound checks.',
        'Enable dimension reduction only if smaller images are acceptable. Each smaller output is checked against the limit.',
        'Check the verified byte count, then download. Aim 2–3 KB below a portal maximum so 1000- vs 1024-byte KB counting never rejects your file.',
      ]}
      faqs={[
        { q: 'How are 1000- and 1024-byte KB handled?', a: 'When you set a minimum and maximum, FormFit targets at least min KB × 1024 bytes and at most max KB × 1000 bytes, so the result passes either counting convention.' },
        { q: 'Why can PNG rarely hit small KB targets?', a: 'PNG is lossless, so it cannot discard detail to shrink the file. Use JPG or WebP for tight 20–50 KB photo limits. Dimension reduction is disabled for PNG.' },
      ]}
      relatedSlugs={['image-compressor', 'bulk-image-compressor', 'photo-resizer', 'resize-image-to-50kb']}
    >
      {!source ? (
        <FileDropzone accept={ACCEPT} onFilesSelected={handleFile}
          title="Drop an image here or choose a file"
          hint="Supports JPG, PNG, WebP, AVIF, GIF, and HEIC. Runs locally in your browser. You can also paste (Ctrl+V)." />
      ) : (
        <div className="space-y-5">
          <fieldset disabled={busy} className="ff-card min-w-0 space-y-4 p-5">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              The maximum is a ceiling. Files can be smaller and are never padded.
              Portal limits use 1,000 bytes per maximum KB and 1,024 bytes per minimum KB.
            </p>
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
              <span><span className="break-all font-semibold text-slate-900 dark:text-white">{source.name}</span>
                <span className="ml-2 text-xs text-slate-500">{source.width}×{source.height} px · {source.inputType} · {formatBytes(source.sizeBytes)}</span></span>
              <button type="button" onClick={reset} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#DC2626]">
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </button>
            </div>
            <div>
              <span className="text-sm text-slate-600 dark:text-slate-300">Target size presets</span>
              <div className="mt-2 flex flex-wrap gap-2">
                {PRESETS_KB.map((kb) => (
                  <button key={kb} type="button" onClick={() => { setMaxKb(String(kb)); setResult(null); }}
                    className={String(maxKb) === String(kb) ? 'ff-btn-primary px-3 py-1.5 text-xs' : 'ff-btn-secondary px-3 py-1.5 text-xs'}>
                    {kb} KB
                  </button>
                ))}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="text-sm text-slate-600 dark:text-slate-300">Max KB
                <input aria-label="Maximum KB" className="ff-input mt-1" type="number" min="1" step="1" value={maxKb}
                  onChange={(e) => { setMaxKb(e.target.value); setResult(null); }} placeholder="Custom maximum" />
              </label>
              <label className="text-sm text-slate-600 dark:text-slate-300">Min KB (optional)
                <input aria-label="Minimum KB" className="ff-input mt-1" type="number" min="0" step="1" value={minKb}
                  onChange={(e) => { setMinKb(e.target.value); setResult(null); }} placeholder="No minimum" />
              </label>
              <label className="text-sm text-slate-600 dark:text-slate-300">Output format
                <select aria-label="Output format" className="ff-input mt-1" value={format}
                  onChange={(e) => { setFormat(e.target.value); setResult(null); }}>
                  <option value="image/jpeg">JPG</option>
                  <option value="image/webp">WebP</option>
                  <option value="image/png">PNG (lossless)</option>
                </select>
              </label>
            </div>
            <label className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
              <input type="checkbox" className="mt-0.5" checked={allowReduction && format !== 'image/png'} disabled={format === 'image/png'}
                onChange={(e) => { setAllowReduction(e.target.checked); setResult(null); }} />
              <span>Allow smaller dimensions if quality alone cannot hit the limit{format === 'image/png' ? ' (not available for lossless PNG)' : ''}</span>
            </label>
            <button type="button" onClick={process} className="ff-btn-primary" disabled={busy}>
              {busy ? 'Compressing…' : 'Compress to target KB'}
            </button>
          </fieldset>
          {busy && <button type="button" className="ff-btn-secondary" onClick={reset}>Cancel</button>}

          {result && (
            <div className="ff-card p-5" role="status">
              {result.achievable ? (
                <>
                  <div className="mb-3 flex justify-between text-xs font-semibold text-slate-500">
                    <span className="text-[#16A34A]">Verified result</span>
                    <span>{result.width}×{result.height} px · {result.blob.type} · {formatBytes(result.blob.size)} ({result.blob.size} bytes)</span>
                  </div>
                  {result.url && <ImageComparison before={source.url} after={result.url} />}
                  {result.reducedDimensions && <p className="mt-3 text-xs text-amber-600 dark:text-amber-400">{result.warnings?.join(' ')}</p>}
                  <button type="button" className="ff-btn-primary mt-4 w-full"
                    onClick={() => downloadBlob(result.blob, outputName)}>
                    <Download className="h-4 w-4" /> Download ({formatBytes(result.blob.size)})
                  </button>
                </>
              ) : (
                <>
                  <p className="font-semibold text-red-600 dark:text-red-400">Target could not be reached</p>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{result.reason}</p>
                  {result.suggestions?.map((s) => <p key={s} className="mt-1 text-sm text-slate-500">{s}</p>)}
                </>
              )}
            </div>
          )}
        </div>
      )}
    </ToolPageLayout>
  );
}
