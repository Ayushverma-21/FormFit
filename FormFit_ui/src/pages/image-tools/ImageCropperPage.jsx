import { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import FreeCrop from '../../components/tools/FreeCrop';
import Cropper from 'react-easy-crop';
import { Crop, Download, RotateCcw, ZoomIn } from '../../components/common/icons';
import FileDropzone from '../../components/common/FileDropzone';
import useTaskGuard from '../../hooks/useTaskGuard';
import ToolPageLayout from '../../components/tools/ToolPageLayout';
import useTrackToolUsage from '../../hooks/useTrackToolUsage';
import { addToast } from '../../store/uiSlice';
import {
  canvasToBlob,
  downloadBlob,
  extensionForMime,
  formatBytes,
  loadImageFromFile,
  renderImageToCanvas,
} from '../../utils/imageUtils';

const ASPECTS = [
  { label: '4:3', value: 4 / 3 },
  { label: '1:1', value: 1 },
  { label: '3.5 : 4.5', value: 3.5 / 4.5 },
  { label: '16:9', value: 16 / 9 },
  { label: '3:1 (Signature)', value: 3 / 1 },
];

export default function ImageCropperPage() {
  const dispatch = useDispatch();
  const task = useTaskGuard();
  const trackUsage = useTrackToolUsage('image-cropper');

  const [source, setSource] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [free, setFree] = useState(false);
  const [aspect, setAspect] = useState(4 / 3);
  const [busy, setBusy] = useState(false);
  const [croppedPixels, setCroppedPixels] = useState(null);
  const [outputFormat, setOutputFormat] = useState('image/jpeg');
  const [result, setResult] = useState(null);

  useEffect(() => () => source?.url && URL.revokeObjectURL(source.url), [source]);
  useEffect(() => () => result?.url && URL.revokeObjectURL(result.url), [result]);

  const onCropComplete = useCallback((_area, pixels) => {
    setCroppedPixels(pixels);
    setResult(null);
  }, []);

  const handleFile = async (file) => {
    const token = task.start();
    try {
      const loaded = await loadImageFromFile(file);
      if (!task.current(token)) { URL.revokeObjectURL(loaded.url); return; }
      setFree(false);
      setSource(loaded);
      setResult(null);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setCroppedPixels(null);
    } catch (err) {
      if (!task.current(token)) return;
      dispatch(addToast({ type: 'error', message: err.message }));
    }
  };

  const handleCrop = async () => {
    if (!source || !croppedPixels) return;
    const token = task.start();
    setBusy(true); setResult(null);
    let canvas;
    try {
      canvas = renderImageToCanvas(source.img, {
        cropArea: croppedPixels,
        backgroundColor: outputFormat === 'image/jpeg' ? '#FFFFFF' : null,
      });
      const blob = await canvasToBlob(canvas, outputFormat, 0.92);
      if (!task.current(token)) return;
      setResult({
        blob,
        url: URL.createObjectURL(blob),
        width: canvas.width,
        height: canvas.height,
      });
      trackUsage(true);
      dispatch(addToast({ type: 'success', message: 'Image cropped successfully!' }));
    } catch (err) {
      if (!task.current(token)) return;
      trackUsage(false);
      dispatch(addToast({ type: 'error', message: err.message }));
    } finally {
      if (canvas) canvas.width = canvas.height = 1;
      if (task.current(token)) setBusy(false);
    }
  };

  return (
    <ToolPageLayout
      title="Image Cropper"
      description="Crop photos, signatures, and certificates in your browser using preset or custom aspect ratios."
      canonicalPath="/image-cropper"
      categoryLabel="Image Tools"
      categoryPath="/all-tools?category=image"
      relatedSlugs={['photo-resizer', 'signature-resizer', 'passport-photo-maker']}
    >
      {!source ? (
        <FileDropzone accept="image/*" onFilesSelected={handleFile} />
      ) : (
        <div className="space-y-5">
          <fieldset disabled={busy} className="ff-card min-w-0 overflow-hidden">
            {free ? <FreeCrop source={source} area={croppedPixels} onChange={pixels => {
              if (!busy) { setCroppedPixels(pixels); setResult(null); }
            }} /> : <div className={`relative h-80 w-full bg-slate-900 sm:h-96 ${busy ? 'pointer-events-none' : ''}`} inert={busy ? '' : undefined}>
              <Cropper
                image={source.url}
                crop={crop}
                zoom={zoom}
                aspect={aspect}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
              />
            </div>}
            <div className="space-y-4 p-5">
              <div className="flex flex-wrap gap-2">
                <button type="button" aria-pressed={free} className="rounded-lg border px-3 py-1.5 text-xs aria-pressed:bg-indigo-600 aria-pressed:text-white"
                  onClick={() => {
                    setFree(true); setResult(null);
                    setCroppedPixels({x:0,y:0,width:source.width,height:source.height});
                  }}>Freeform</button>
                {ASPECTS.map((a) => (
                  <button
                    key={a.label}
                    type="button"
                    onClick={() => { if (!free && aspect === a.value) return; setFree(false); setAspect(a.value); setResult(null); setCroppedPixels(null); }}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                      !free && aspect === a.value
                        ? 'bg-[#2563EB] text-white'
                        : 'border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
              <label hidden={free} className="text-sm">Custom aspect ratio (width ÷ height)
                <input className="ff-input mt-1" type="number" min="0.1" max="10" step="0.01" value={aspect} onChange={event => {
                  const next = Number(event.target.value);
                  if (Number.isFinite(next) && next >= 0.1 && next <= 10) { setAspect(next); setResult(null); setCroppedPixels(null); }
                }} />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className={free ? "hidden" : "flex items-center gap-3"}>
                  <ZoomIn className="h-4 w-4 text-slate-500" />
                  <input
                    type="range"
                    aria-label="Crop zoom"
                    min={1}
                    max={3}
                    step={0.05}
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="w-full accent-[#2563EB]"
                  />
                </div>
                <select
                  aria-label="Output format"
                  value={outputFormat}
                  onChange={(e) => { setOutputFormat(e.target.value); setResult(null); }}
                  className="ff-input"
                >
                  <option value="image/jpeg">JPG</option>
                  <option value="image/png">PNG</option>
                  <option value="image/webp">WebP</option>
                </select>
              </div>
              <div className="flex flex-wrap gap-3">
                <button type="button" disabled={busy || !croppedPixels} onClick={handleCrop} className="ff-btn-primary">
                  <Crop className="h-4 w-4" />
                  <span>Crop Image</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    task.cancel();
                    setSource(null);
                    setResult(null);
                  }}
                  className="ff-btn-secondary"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Reset</span>
                </button>
              </div>
            </div>
          </fieldset>
          {busy && <button className="ff-btn-secondary" onClick={() => { task.cancel(); setBusy(false); }}>Cancel</button>}

          {result && (
            <div className="ff-card p-5">
              <div className="mb-3 flex justify-between text-xs font-semibold text-slate-500">
                <span>Cropped Output</span>
                <span className="text-[#16A34A]">
                  {result.width}×{result.height} px • {formatBytes(result.blob.size)}
                </span>
              </div>
              <img src={result.url} alt="Cropped result" className="mx-auto max-h-64 rounded-lg" />
              <button
                type="button"
                onClick={() =>
                  downloadBlob(
                    result.blob,
                    `cropped-formfit.${extensionForMime(result.blob.type)}`
                  )
                }
                className="ff-btn-primary mt-4 w-full"
              >
                <Download className="h-4 w-4" />
                <span>Download Cropped Image</span>
              </button>
            </div>
          )}
        </div>
      )}
    </ToolPageLayout>
  );
}
