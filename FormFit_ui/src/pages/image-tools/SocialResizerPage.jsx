import { useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Download, FileArchive, RotateCcw } from '../../components/common/icons';
import FileDropzone from '../../components/common/FileDropzone';
import ToolPageLayout from '../../components/tools/ToolPageLayout';
import useTaskGuard from '../../hooks/useTaskGuard';
import { addToast } from '../../store/uiSlice';
import { canvasToBlob, downloadBlob, formatBytes, loadImageFromFile } from '../../utils/imageUtils';
import { SOCIAL_PRESETS, fitImageToFrame } from '../../utils/socialUtils';
import { createZipBlob } from '../../utils/zipUtils';

const ACCEPT = 'image/jpeg,image/png,image/webp,image/avif,image/gif,.heic,.heif';

export default function SocialResizerPage() {
  const dispatch = useDispatch();
  const task = useTaskGuard();
  const urlsRef = useRef([]);
  const [source, setSource] = useState(null);
  const [selected, setSelected] = useState(['instagram-square', 'instagram-portrait', 'youtube-thumbnail']);
  const [fitMode, setFitMode] = useState('cover');
  const [focalX, setFocalX] = useState(50);
  const [focalY, setFocalY] = useState(50);
  const [quality, setQuality] = useState(90);
  const [results, setResults] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => () => {
    urlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    urlsRef.current = [];
  }, []);

  const reset = () => {
    task.cancel();
    if (source?.url) URL.revokeObjectURL(source.url);
    urlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    urlsRef.current = [];
    setSource(null);
    setResults([]);
    setBusy(false);
  };

  const handleFile = async (file) => {
    const token = task.start();
    try {
      const { fileIsHeic, decodeHeicToPng } = await import('../../utils/heicUtils');
      let working = file;
      if (await fileIsHeic(file)) {
        const png = await decodeHeicToPng(file);
        working = new File([png], 'photo.png', { type: 'image/png' });
      }
      const loaded = await loadImageFromFile(working);
      if (!task.current(token)) { URL.revokeObjectURL(loaded.url); return; }
      if (source?.url) URL.revokeObjectURL(source.url);
      setSource({ ...loaded, name: file.name });
      setResults([]);
    } catch (err) {
      if (task.current(token)) dispatch(addToast({ type: 'error', message: err.message }));
    }
  };

  const togglePreset = (id) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]));
    setResults([]);
  };

  const generate = async () => {
    if (!source || !selected.length) return;
    const token = task.start();
    setBusy(true);
    const next = [];
    try {
      for (const preset of SOCIAL_PRESETS.filter((p) => selected.includes(p.id))) {
        if (!task.current(token)) return;
        let canvas;
        try {
          canvas = fitImageToFrame(source.img, {
            width: preset.width, height: preset.height, mode: fitMode, focalX, focalY,
          });
          const blob = await canvasToBlob(canvas, 'image/jpeg', quality / 100);
          const url = URL.createObjectURL(blob);
          urlsRef.current.push(url);
          next.push({ preset, blob, url, name: `${preset.id}-${preset.width}x${preset.height}.jpg` });
        } finally {
          if (canvas) canvas.width = canvas.height = 1;
        }
      }
      if (!task.current(token)) return;
      setResults(next);
      dispatch(addToast({ type: 'success', message: `Generated ${next.length} verified size${next.length === 1 ? '' : 's'}.` }));
    } catch (err) {
      if (task.current(token)) dispatch(addToast({ type: 'error', message: err.message }));
    } finally {
      if (task.current(token)) setBusy(false);
    }
  };

  const downloadZip = async () => {
    try {
      const zip = await createZipBlob(results.map((r) => ({ name: r.name, blob: r.blob })));
      downloadBlob(zip, 'formfit-social-sizes.zip');
    } catch (err) {
      dispatch(addToast({ type: 'error', message: err.message }));
    }
  };

  return (
    <ToolPageLayout
      title="Social Media Image Resizer"
      description="Resize and fit one photo for several social platforms at exact pixel sizes, entirely in your browser."
      canonicalPath="/social-media-image-resizer"
      categoryLabel="Image Tools"
      categoryPath="/all-tools?category=image"
      instructions={[
        'Upload a photo (JPG, PNG, WebP, AVIF, GIF, or HEIC).',
        'Select one or more platform presets and choose cover, contain, or blur-pad fit.',
        'For cover fit, move the focal point onto your subject, generate, and download each size or all as ZIP.',
      ]}
      faqs={[
        { q: 'What is the difference between cover, contain, and blur-pad?', a: 'Cover crops to fill the frame around your focal point. Contain fits the whole image with a solid background. Blur-pad fills the background with a soft blurred copy of your photo.' },
        { q: 'Are the preset sizes current platform rules?', a: 'They are common export pixel sizes for those placements. Platforms change recommendations often, so confirm the placement you are posting to before uploading.' },
      ]}
      relatedSlugs={['photo-resizer', 'image-cropper', 'bulk-image-compressor', 'image-compressor']}
    >
      <div className="space-y-5">
        {!source ? (
          <FileDropzone accept={ACCEPT} onFilesSelected={handleFile}
            title="Drop an image here or choose a file"
            hint="Supports JPG, PNG, WebP, AVIF, GIF, and HEIC. Runs locally in your browser. You can also paste (Ctrl+V)." />
        ) : (
          <>
            <fieldset disabled={busy} className="ff-card min-w-0 space-y-4 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                <span><span className="font-semibold text-slate-900 dark:text-ff-heading">{source.name}</span>
                  <span className="ml-2 text-xs text-slate-500 dark:text-ff-muted">{source.width}×{source.height} px · {formatBytes(source.sizeBytes)}</span></span>
                <button type="button" onClick={reset} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#DC2626] dark:text-ff-error dark:hover:text-ff-error">
                  <RotateCcw className="h-3.5 w-3.5" /> Reset
                </button>
              </div>
              <div>
                <span className="text-sm font-medium text-slate-700 dark:text-ff-heading">Platform presets</span>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {SOCIAL_PRESETS.map((preset) => (
                    <label key={preset.id} className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-ff-border">
                      <input type="checkbox" checked={selected.includes(preset.id)} onChange={() => togglePreset(preset.id)} />
                      <span>{preset.label} ({preset.width}×{preset.height})</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <label className="text-sm text-slate-600 dark:text-ff-heading">Fit mode
                  <select aria-label="Fit mode" className="ff-input mt-1" value={fitMode} onChange={(e) => { setFitMode(e.target.value); setResults([]); }}>
                    <option value="cover">Cover (crop to fill)</option>
                    <option value="contain">Contain (fit whole image)</option>
                    <option value="blur-pad">Blur-pad (blurred background)</option>
                  </select>
                </label>
                <label className="text-sm text-slate-600 dark:text-ff-heading">JPG quality ({quality}%)
                  <input aria-label="JPG quality" type="range" min="10" max="100" value={quality}
                    onChange={(e) => setQuality(Number(e.target.value))} className="mt-2 w-full accent-[#2563EB] dark:accent-ff-accent" />
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="text-xs text-slate-500 dark:text-ff-muted">Focal X ({focalX}%)
                    <input aria-label="Focal X" type="range" min="0" max="100" value={focalX} disabled={fitMode !== 'cover'}
                      onChange={(e) => { setFocalX(Number(e.target.value)); setResults([]); }} className="mt-1 w-full accent-[#2563EB] dark:accent-ff-accent" />
                  </label>
                  <label className="text-xs text-slate-500 dark:text-ff-muted">Focal Y ({focalY}%)
                    <input aria-label="Focal Y" type="range" min="0" max="100" value={focalY} disabled={fitMode !== 'cover'}
                      onChange={(e) => { setFocalY(Number(e.target.value)); setResults([]); }} className="mt-1 w-full accent-[#2563EB] dark:accent-ff-accent" />
                  </label>
                </div>
              </div>
              <button type="button" onClick={generate} className="ff-btn-primary" disabled={busy || !selected.length}>
                {busy ? 'Generating…' : `Generate ${selected.length} size${selected.length === 1 ? '' : 's'}`}
              </button>
            </fieldset>
            {results.length > 0 && (
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  {results.map((r) => (
                    <div key={r.preset.id} className="ff-card p-4">
                      <div className="mb-2 flex justify-between text-xs font-semibold text-slate-500 dark:text-ff-muted">
                        <span>{r.preset.label}</span><span>{r.preset.width}×{r.preset.height} · {formatBytes(r.blob.size)}</span>
                      </div>
                      <img src={r.url} alt={r.preset.label} className="max-h-48 w-auto rounded-lg" />
                      <button type="button" className="ff-btn-secondary mt-3 w-full px-3 py-2 text-xs"
                        onClick={() => downloadBlob(r.blob, r.name)}>
                        <Download className="h-3.5 w-3.5" /> Download JPG
                      </button>
                    </div>
                  ))}
                </div>
                <button type="button" onClick={downloadZip} className="ff-btn-primary w-full">
                  <FileArchive className="h-4 w-4" /> Download all as ZIP ({results.length})
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </ToolPageLayout>
  );
}
