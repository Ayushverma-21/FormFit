import { useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { AlertTriangle, CheckCircle2, Download, FileArchive } from '../../components/common/icons';
import FileDropzone from '../../components/common/FileDropzone';
import ToolPageLayout from '../../components/tools/ToolPageLayout';
import useTaskGuard from '../../hooks/useTaskGuard';
import useTrackToolUsage from '../../hooks/useTrackToolUsage';
import { addToast } from '../../store/uiSlice';
import { compressToTargetRange } from '../../utils/compressionUtils';
import { detectSignatureBoundingBox, downloadBlob, extensionForMime, formatBytes, loadImageFromFile } from '../../utils/imageUtils';
import { createZipBlob } from '../../utils/zipUtils';

const ACCEPT = 'image/jpeg,image/png,image/webp,image/avif,image/gif,.heic,.heif';

function useLoadedImage(dispatch, invalidate) {
  const task = useTaskGuard();
  const [loaded, setLoaded] = useState(null);
  useEffect(() => () => { if (loaded?.url) URL.revokeObjectURL(loaded.url); }, [loaded]);
  const handleFile = async (file) => {
    const token = task.start();
    try {
      let working = file;
      const { fileIsHeic, decodeHeicToPng } = await import('../../utils/heicUtils');
      if (await fileIsHeic(file)) {
        const png = await decodeHeicToPng(file);
        working = new File([png], 'image.png', { type: 'image/png' });
      }
      const next = await loadImageFromFile(working);
      if (!task.current(token)) { URL.revokeObjectURL(next.url); return; }
      invalidate();
      setLoaded({ ...next, name: file.name });
    } catch (err) {
      if (task.current(token)) dispatch(addToast({ type: 'error', message: err.message }));
    }
  };
  return [loaded, handleFile, () => { task.cancel(); setLoaded(null); }];
}

function Panel({ stepLabel, heading, hint, loaded, onFile, settings, onSetting, trimLabel, children }) {
  const targetW = Number(settings.width);
  const targetH = Number(settings.height);
  const ratioMismatch = loaded && targetW > 0 && targetH > 0
    && Math.abs((loaded.width / loaded.height) / (targetW / targetH) - 1) > 0.02;
  return (
    <section className="ff-card min-w-0 space-y-4 p-5" aria-label={heading}>
      <div>
        <p className="text-xs font-bold uppercase tracking-wide text-blue-700 dark:text-blue-300">{stepLabel}</p>
        <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">{heading}</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{hint}</p>
      </div>
      {!loaded ? (
        <FileDropzone accept={ACCEPT} onFilesSelected={onFile}
          title={`Upload ${heading.toLowerCase()}`} hint="Focus this area to paste an image (Ctrl+V)." />
      ) : (
        <>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            <span className="font-semibold text-slate-900 dark:text-white">{loaded.name}</span>
            <span className="ml-2 text-xs text-slate-600 dark:text-slate-300">{loaded.width}×{loaded.height} px · {formatBytes(loaded.sizeBytes)}</span>
          </p>
          {ratioMismatch && (
            <p className="flex items-start gap-2 text-xs text-amber-600 dark:text-amber-400" role="status">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>Source aspect ratio differs from {targetW}×{targetH} px. The export will be fitted to the exact size and may stretch — crop to the target ratio first for a clean result.</span>
            </p>
          )}
        </>
      )}
      <div className="grid grid-cols-2 gap-3">
        <label className="text-xs text-slate-600 dark:text-slate-300">Width (px)
          <input aria-label={`${heading} width`} className="ff-input mt-1" type="number" min="1" value={settings.width}
            onChange={(e) => onSetting('width', e.target.value)} />
        </label>
        <label className="text-xs text-slate-600 dark:text-slate-300">Height (px)
          <input aria-label={`${heading} height`} className="ff-input mt-1" type="number" min="1" value={settings.height}
            onChange={(e) => onSetting('height', e.target.value)} />
        </label>
        <label className="text-xs text-slate-600 dark:text-slate-300">Min KB (optional)
          <input aria-label={`${heading} minimum KB`} className="ff-input mt-1" type="number" min="0" value={settings.minKb}
            onChange={(e) => onSetting('minKb', e.target.value)} placeholder="No minimum" />
        </label>
        <label className="text-xs text-slate-600 dark:text-slate-300">Max KB (optional)
          <input aria-label={`${heading} maximum KB`} className="ff-input mt-1" type="number" min="1" value={settings.maxKb}
            onChange={(e) => onSetting('maxKb', e.target.value)} placeholder="No maximum" />
        </label>
      </div>
      <label className="text-xs text-slate-600 dark:text-slate-300">Output format
        <select aria-label={`${heading} format`} className="ff-input mt-1" value={settings.format}
          onChange={(e) => onSetting('format', e.target.value)}>
          <option value="image/jpeg">JPG</option>
          <option value="image/webp">WebP (only if the portal accepts it)</option>
          <option value="image/png">PNG (lossless)</option>
        </select>
      </label>
      {trimLabel && (
        <label className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
          <input type="checkbox" className="mt-0.5" checked={settings.trim}
            onChange={(e) => onSetting('trim', e.target.checked)} />
          <span>{trimLabel}</span>
        </label>
      )}
      {children}
    </section>
  );
}

export default function ExamPhotoSignaturePage() {
  const dispatch = useDispatch();
  const task = useTaskGuard();
  const processing = useRef(false);
  const trackUsage = useTrackToolUsage('exam-photo-signature');
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState({ photo: null, signature: null });
  const invalidate = () => {
    task.cancel();
    processing.current = false;
    setBusy(false);
    setResults({ photo: null, signature: null });
  };
  const [photo, handlePhoto, resetPhoto] = useLoadedImage(dispatch, invalidate);
  const [signature, handleSignature, resetSignature] = useLoadedImage(dispatch, invalidate);
  const [photoSettings, setPhotoSettings] = useState({ width: 500, height: 500, minKb: '', maxKb: '100', format: 'image/jpeg' });
  const [signSettings, setSignSettings] = useState({ width: 500, height: 200, minKb: '', maxKb: '50', format: 'image/jpeg', trim: true });

  useEffect(() => () => {
    Object.values(results).forEach((r) => { if (r?.url) URL.revokeObjectURL(r.url); });
  }, [results]);

  const update = (setter) => (key, value) => {
    setter((prev) => ({ ...prev, [key]: value }));
    invalidate();
  };

  const processPanel = async (loaded, settings, kind) => {
    if (!loaded) return null;
    const width = Number(settings.width);
    const height = Number(settings.height);
    if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) {
      throw new Error('Enter whole-pixel width and height for both panels.');
    }
    const cropArea = settings.trim ? detectSignatureBoundingBox(loaded.img) : null;
    const outcome = await compressToTargetRange({
      sourceImg: loaded.img,
      cropArea,
      targetWidth: width,
      targetHeight: height,
      mimeType: settings.format,
      minBytes: settings.minKb ? Math.ceil(Number(settings.minKb) * 1024) : 0,
      maxBytes: settings.maxKb ? Math.floor(Number(settings.maxKb) * 1000) : null,
    });
    if (!outcome.blob) return { ...outcome, kind, sourceName: loaded.name };
    return {
      ...outcome,
      kind,
      name: `${loaded.name.replace(/\.[^.]+$/, '')}-${kind}.${extensionForMime(settings.format)}`,
    };
  };

  const processBoth = async () => {
    if (processing.current) return;
    const token = task.start();
    processing.current = true;
    setBusy(true);
    setResults({ photo: null, signature: null });
    try {
      const photoResult = photo ? await processPanel(photo, photoSettings, 'photo') : null;
      if (!task.current(token)) return;
      const signResult = signature ? await processPanel(signature, signSettings, 'signature') : null;
      if (!task.current(token)) return;
      for (const result of [photoResult, signResult]) {
        if (result?.achievable && result.blob) result.url = URL.createObjectURL(result.blob);
      }
      setResults({ photo: photoResult, signature: signResult });
      const failures = [photoResult, signResult].filter((r) => r && !r.achievable);
      if (failures.length) {
        dispatch(addToast({ type: 'error', message: failures.map((f) => f.reason).join(' ') }));
        trackUsage(false);
      } else {
        trackUsage(true);
        dispatch(addToast({ type: 'success', message: 'Output checked against your entered sizes.' }));
      }
    } catch (err) {
      if (task.current(token)) dispatch(addToast({ type: 'error', message: err.message }));
    } finally {
      if (task.current(token)) {
        processing.current = false;
        setBusy(false);
      }
    }
  };

  const downloadBothZip = async () => {
    const entries = [results.photo, results.signature]
      .filter((r) => r?.achievable && r.blob)
      .map((r) => ({ name: r.name, blob: r.blob }));
    try {
      const zip = await createZipBlob(entries);
      downloadBlob(zip, 'formfit-exam-photo-signature.zip');
    } catch (err) {
      dispatch(addToast({ type: 'error', message: err.message }));
    }
  };

  const resultBlock = (result, label) => result && (
    <div className="rounded-lg border border-slate-200 p-3 text-sm dark:border-slate-700" role="status">
      {result.achievable ? (
        <>
          <p className="flex items-center gap-1.5 font-semibold text-[#16A34A]"><CheckCircle2 className="h-4 w-4" /> {label} verified</p>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{result.width}×{result.height} px · {formatBytes(result.blob.size)}</p>
          {result.url && <img src={result.url} alt={`${label} result`} className="mt-2 max-h-32 rounded" />}
          <button type="button" className="ff-btn-secondary mt-2 w-full px-3 py-2 text-xs"
            onClick={() => downloadBlob(result.blob, result.name)}>
            <Download className="h-3.5 w-3.5" /> Download {label}
          </button>
        </>
      ) : (
        <p className="text-xs text-red-600 dark:text-red-400">{label}: {result.reason}</p>
      )}
    </div>
  );

  const bothReady = results.photo?.achievable && results.signature?.achievable;

  return (
    <ToolPageLayout
      title="Exam Photo and Signature Maker"
      description="Prepare an applicant photo and a signature side by side with your own entered dimensions and KB limits, verified on your device."
      canonicalPath="/exam-photo-signature"
      categoryLabel="Exam Tools"
      categoryPath="/all-tools?category=exam"
      instructions={[
        'Read both the photo and signature dimensions and KB windows from your official exam notification.',
        'Enter those values in each panel (or adjust the starting examples), then upload your photo and signature scan.',
        'Portal limits use 1,024 bytes per minimum KB and 1,000 per maximum KB. Review the previews and download individually or together as a ZIP.',
      ]}
      examples={[
        'Starting values are editable examples only — they are not official requirements for any exam.',
        'Aim 2–3 KB below a stated maximum so 1000- vs 1024-byte KB counting cannot reject your file.',
        'Use a plain light background for the photo and sign on unruled white paper for the signature.',
      ]}
      faqs={[
        { q: 'Where do the preset values come from?', a: 'Nowhere built-in: you enter the width, height, and KB window from your official notification. FormFit does not ship invented exam presets. The Government Exam Toolkit loads only requirements published through its review process.' },
        { q: 'Are both files processed in the browser?', a: 'Yes. Both are resized, compressed to your entered KB windows, and verified locally — nothing is uploaded.' },
      ]}
      relatedSlugs={['signature-resizer', 'passport-photo-maker', 'compress-image-to-kb', 'photo-resizer']}
    >
      <div className="space-y-5">
        <div className="grid gap-5 lg:grid-cols-2">
          <Panel
            stepLabel="Step 1 · Applicant photo"
            heading="Applicant Photo"
            hint="Enter the photo size from your exam notification."
            loaded={photo}
            onFile={handlePhoto}
            settings={photoSettings}
            onSetting={update(setPhotoSettings)}
          >
            {resultBlock(results.photo, 'Photo')}
          </Panel>
          <Panel
            stepLabel="Step 2 · Signature"
            heading="Signature"
            hint="Enter the signature size from your exam notification."
            loaded={signature}
            onFile={handleSignature}
            settings={signSettings}
            onSetting={update(setSignSettings)}
            trimLabel="Trim surrounding white space before resizing (keeps every ink stroke). The trimmed signature is then fitted to the exact size, which can stretch wide signatures — check the preview."
          >
            {resultBlock(results.signature, 'Signature')}
          </Panel>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={processBoth} className="ff-btn-primary" disabled={busy || (!photo && !signature)}>
            {busy ? 'Processing…' : 'Process photo and signature'}
          </button>
          <button type="button" onClick={downloadBothZip} className="ff-btn-secondary" disabled={busy || !bothReady}>
            <FileArchive className="h-4 w-4" /> Download both as ZIP
          </button>
          <button type="button" className="ff-btn-secondary"
            onClick={() => { invalidate(); resetPhoto(); resetSignature(); }}>
            Reset
          </button>
        </div>
      </div>
    </ToolPageLayout>
  );
}
