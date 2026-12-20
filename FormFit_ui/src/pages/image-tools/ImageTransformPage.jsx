import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Download, FlipHorizontal, FlipVertical, RotateCcw, RotateCw } from '../../components/common/icons';
import FileDropzone from '../../components/common/FileDropzone';
import ToolPageLayout from '../../components/tools/ToolPageLayout';
import useTrackToolUsage from '../../hooks/useTrackToolUsage';
import { addToast } from '../../store/uiSlice';
import useTaskGuard from '../../hooks/useTaskGuard';
import {
  canvasToBlob,
  downloadBlob,
  extensionForMime,
  formatBytes,
  loadImageFromFile,
  renderImageToCanvas,
} from '../../utils/imageUtils';

export default function ImageTransformPage({ mode = 'rotate' }) {
  const isRotate = mode === 'rotate' || mode === 'both';
  const isFlip = mode === 'flip' || mode === 'both';
  const slug = mode === 'both' ? 'rotate-and-flip-image' : isRotate ? 'image-rotator' : 'image-flipper';
  const dispatch = useDispatch();
  const task = useTaskGuard();
  const [busy, setBusy] = useState(false);
  const trackUsage = useTrackToolUsage(slug);

  const [source, setSource] = useState(null);
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [outputFormat, setOutputFormat] = useState('image/jpeg');
  const [result, setResult] = useState(null);

  useEffect(() => () => source?.url && URL.revokeObjectURL(source.url), [source]);
  useEffect(() => () => result?.url && URL.revokeObjectURL(result.url), [result]);

  const handleFile = async (file) => {
    const token = task.start();
    try {
      const loaded = await loadImageFromFile(file);
      if (!task.current(token)) { URL.revokeObjectURL(loaded.url); return; }
      setSource(loaded);
      setRotation(0);
      setFlipH(false);
      setFlipV(false);
      setResult(null);
    } catch (err) {
      if (!task.current(token)) return;
      dispatch(addToast({ type: 'error', message: err.message }));
    }
  };

  const applyTransform = async (nextRot = rotation, nextH = flipH, nextV = flipV) => {
    if (!source) return;
    const token = task.start();
    setBusy(true); setResult(null);
    let canvas;
    try {
    canvas = renderImageToCanvas(source.img, {
      rotation: nextRot,
      flipH: nextH,
      flipV: nextV,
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
    } catch (error) {
      if (task.current(token)) { dispatch(addToast({ type: 'error', message: error.message })); trackUsage(false); }
    } finally {
      if (canvas) canvas.width = canvas.height = 1;
      if (task.current(token)) setBusy(false);
    }
  };

  return (
    <ToolPageLayout
      title={mode === 'both' ? 'Rotate and Flip Image' : isRotate ? 'Image Rotator' : 'Image Flipper'}
      description={
        mode === 'both'
          ? 'Rotate by 90°, 180°, 270°, or any custom angle and flip horizontally or vertically, in any combination, directly in your browser.'
          : isRotate
            ? 'Rotate photos and scanned documents by 90°, 180°, 270°, or any custom angle directly in your browser.'
            : 'Flip images horizontally or vertically. Choose PNG for lossless output; JPG and WebP encoding may reduce quality.'
      }
      canonicalPath={mode === 'both' ? '/rotate-and-flip-image' : isRotate ? '/image-rotator' : '/image-flipper'}
      categoryLabel="Image Tools"
      categoryPath="/all-tools?category=image"
      relatedSlugs={['photo-adjuster', 'photo-resizer', 'image-cropper', 'image-rotator', 'image-flipper']}
    >
      {!source ? (
        <FileDropzone accept="image/*" onFilesSelected={handleFile} />
      ) : (
        <div className="space-y-5">
          <fieldset disabled={busy} className="ff-card min-w-0 p-5 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {isRotate && (
                <>
                  {[90, 180, 270].map((deg) => (
                    <button
                      key={deg}
                      type="button"
                      onClick={() => {
                        const next = (rotation + deg) % 360;
                        setRotation(next);
                        applyTransform(next, flipH, flipV);
                      }}
                      className="ff-btn-secondary px-3 py-2 text-xs"
                    >
                      <RotateCw className="h-3.5 w-3.5" />
                      <span>+{deg}°</span>
                    </button>
                  ))}
                  <div className="flex items-center gap-2 ml-2">
                    <span className="text-xs text-slate-500">Angle: {rotation}°</span>
                    <input
                      type="range"
                      aria-label="Rotation angle"
                      min="0"
                      max="359"
                      value={rotation}
                      onChange={(e) => {
                        const next = Number(e.target.value);
                        setRotation(next);
                        setResult(null);
                      }}
                      className="w-36 accent-[#2563EB]"
                    />
                  </div>
                </>
              )}
              {isFlip && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      const next = !flipH;
                      setFlipH(next);
                      applyTransform(rotation, next, flipV);
                    }}
                    className="ff-btn-primary"
                  >
                    <FlipHorizontal className="h-4 w-4" />
                    <span>Flip Horizontal</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = !flipV;
                      setFlipV(next);
                      applyTransform(rotation, flipH, next);
                    }}
                    className="ff-btn-secondary"
                  >
                    <FlipVertical className="h-4 w-4" />
                    <span>Flip Vertical</span>
                  </button>
                </>
              )}

              <select
                aria-label="Output format"
                value={outputFormat}
                onChange={(e) => { setOutputFormat(e.target.value); setResult(null); }}
                className="ff-input ml-auto w-28"
              >
                <option value="image/jpeg">JPG</option>
                <option value="image/png">PNG</option>
                <option value="image/webp">WebP</option>
              </select>

              <button
                type="button"
                onClick={() => {
                  task.cancel(); setBusy(false);
                  setSource(null);
                  setResult(null);
                }}
                className="ff-btn-secondary"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Reset</span>
              </button>
            </div>
          </fieldset>

          <div className="ff-card p-5">
            <div className="mb-3 flex justify-between text-xs font-semibold text-slate-500">
              <span>Preview</span>
              <span>
                {result
                  ? `${result.width}×${result.height} px • ${formatBytes(result.blob.size)}`
                  : `${source.width}×${source.height} px • ${formatBytes(source.sizeBytes)}`}
              </span>
            </div>
            <div className="flex h-72 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800">
              <img
                src={result ? result.url : source.url}
                alt="Transform preview"
                className="max-h-full max-w-full object-contain"
              />
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                if (!result) {
                  await applyTransform();
                  return;
                }
                downloadBlob(
                  result.blob,
                  `${slug}-formfit.${extensionForMime(result.blob.type)}`
                );
              }}
              className="ff-btn-primary mt-4 w-full"
            >
              <Download className="h-4 w-4" />
              <span>{busy ? 'Processing…' : result ? 'Download Transformed Image' : 'Generate Preview'}</span>
            </button>
          </div>
        </div>
      )}
    </ToolPageLayout>
  );
}
