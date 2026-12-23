import { useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import {
  AlertTriangle,
  CheckCircle2,
  Crop,
  Download,
  RotateCcw,
  Scissors,
  Sliders,
} from '../../components/common/icons';
import FileDropzone from '../../components/common/FileDropzone';
import useTaskGuard from '../../hooks/useTaskGuard';
import ImageCropModal from '../../components/tools/ImageCropModal';
import ToolPageLayout from '../../components/tools/ToolPageLayout';
import { addToast } from '../../store/uiSlice';
import { compressToTargetRange } from '../../utils/compressionUtils';
import { readByteRange, readDimensions } from '../../utils/imageInputs';
import {
  detectSignatureBoundingBox,
  downloadBlob,
  extensionForMime,
  formatBytes,
  loadImageFromFile,
} from '../../utils/imageUtils';

export default function SignatureResizerPage() {
  const dispatch = useDispatch();
  const task = useTaskGuard();
  const processing = useRef(false);

  const [source, setSource] = useState(null);
  const [cropArea, setCropArea] = useState(null);
  const [cropOpen, setCropOpen] = useState(false);

  const [widthPx, setWidthPx] = useState('140');
  const [heightPx, setHeightPx] = useState('60');
  const [targetMaxKb, setTargetMaxKb] = useState('20');
  const [targetMinKb, setTargetMinKb] = useState('');
  const [grayscale, setGrayscale] = useState(false);
  const [whiteBackground, setWhiteBackground] = useState(true);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [blackAndWhite, setBlackAndWhite] = useState(false);
  const [outputFormat, setOutputFormat] = useState('image/jpeg');

  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState(null);
  const [errorInfo, setErrorInfo] = useState(null);

  useEffect(() => () => source?.url && URL.revokeObjectURL(source.url), [source]);
  useEffect(() => () => result?.url && URL.revokeObjectURL(result.url), [result]);

  const handleFile = async (file) => {
    const token = task.start();
    try {
      const loaded = await loadImageFromFile(file);
      if (!task.current(token)) { URL.revokeObjectURL(loaded.url); return; }
      setSource(loaded);
      setCropArea(null);
      setResult(null);
      setErrorInfo(null);
    } catch (err) {
      if (!task.current(token)) return;
      dispatch(addToast({ type: 'error', message: err.message }));
    }
  };

  const handleAutoTrim = () => {
    if (!source) return;
    const box = detectSignatureBoundingBox(source.img, 238, 10);
    setCropArea(box);
    setResult(null);
    dispatch(addToast({ type: 'info', message: 'Trimmed excess white space around signature.' }));
  };

  const handleProcess = async () => {
    if (!source || processing.current) return;
    processing.current = true;
    const token = task.start();
    setIsProcessing(true);
    setErrorInfo(null);
    setResult(null);

    try {
      const { minBytes, maxBytes } = readByteRange(targetMinKb, targetMaxKb);
      const dimensions = readDimensions(widthPx, heightPx);

      const compressed = await compressToTargetRange({
        sourceImg: source.img,
        cropArea,
        ...dimensions,
        mimeType: outputFormat,
        minBytes,
        maxBytes,
        initialQuality: 0.9,
        backgroundColor: whiteBackground ? '#FFFFFF' : null,
        grayscale,
        brightness,
        contrast,
        bwThreshold: blackAndWhite ? 128 : null,
      });

      if (!task.current(token)) return;
      if (!compressed.achievable) {
        setErrorInfo({ reason: compressed.reason, suggestions: compressed.suggestions || [] });
        return;
      }

      setResult({
        ...compressed,
        url: URL.createObjectURL(compressed.blob),
      });
      dispatch(addToast({ type: 'success', message: 'Signature resized and validated!' }));
    } catch (err) {
      if (!task.current(token)) return;
      setErrorInfo({ reason: err.message, suggestions: [] });
    } finally {
      processing.current = false;
      if (task.current(token)) setIsProcessing(false);
    }
  };

  return (
    <ToolPageLayout
      title="Signature Resizer"
      description="Crop excess margins, adjust brightness and contrast, convert to grayscale, and resize your scanned signature cleanly without altering your strokes."
      canonicalPath="/signature-resizer"
      categoryLabel="Image Tools"
      categoryPath="/all-tools?category=image"
      instructions={[
        'Sign on plain white paper with black or blue ink and upload a clear photo or scan.',
        'Click "Auto-Trim White Space" or manually crop tight around your signature.',
        'Set width & height (e.g. 140 × 60 px or 280 × 120 px) and target KB range.',
        'Adjust brightness/contrast if needed, then process and download JPG or PNG.',
      ]}
      examples={[
        'Practice example only: 140 × 60 px with a custom JPG byte range.',
        'Read the current official notification before choosing dimensions or file size. No examination compliance is implied.',
      ]}
      faqs={[
        {
          q: 'Does FormFit redraw or modify my handwriting?',
          a: 'No. FormFit strictly crops, scales, and adjusts brightness/contrast of your original uploaded image so your authentic signature strokes are preserved.',
        },
      ]}
      relatedSlugs={['photo-resizer', 'resize-image-to-10kb', 'resize-image-to-20kb', 'exam-photo-resizer']}
    >
      {!source ? (
        <FileDropzone
          accept="image/jpeg,image/jpg,image/png,image/webp"
          onFilesSelected={handleFile}
          title="Upload your scanned signature"
          maxSizeLabel="JPG, PNG, WebP • Processed locally"
        />
      ) : (
        <div className="space-y-6">
          <fieldset disabled={isProcessing} onChange={() => setResult(null)} className="ff-card min-w-0 p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4 dark:border-ff-border">
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={handleAutoTrim} className="ff-btn-secondary px-3 py-1.5 text-xs">
                  <Scissors className="h-3.5 w-3.5" />
                  <span>Auto-Trim White Space</span>
                </button>
                <button type="button" onClick={() => setCropOpen(true)} className="ff-btn-secondary px-3 py-1.5 text-xs">
                  <Crop className="h-3.5 w-3.5" />
                  <span>Manual Crop</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  task.cancel();
                  setIsProcessing(false);
                  setSource(null);
                  setResult(null);
                  setCropArea(null);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#DC2626] dark:text-ff-error dark:hover:text-ff-error"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label htmlFor="signature-control-1" className="mb-1 block text-xs text-slate-500 dark:text-ff-muted">Width (px)</label>
                <input id="signature-control-1" type="number" min="10" value={widthPx} onChange={(e) => setWidthPx(e.target.value)} className="ff-input" />
              </div>
              <div>
                <label htmlFor="signature-control-2" className="mb-1 block text-xs text-slate-500 dark:text-ff-muted">Height (px)</label>
                <input id="signature-control-2" type="number" min="10" value={heightPx} onChange={(e) => setHeightPx(e.target.value)} className="ff-input" />
              </div>
              <div>
                <label htmlFor="signature-control-3" className="mb-1 block text-xs text-slate-500 dark:text-ff-muted">Min KB (opt.)</label>
                <input id="signature-control-3" type="number" min="0" value={targetMinKb} onChange={(e) => setTargetMinKb(e.target.value)} className="ff-input" />
              </div>
              <div>
                <label htmlFor="signature-control-4" className="mb-1 block text-xs text-slate-500 dark:text-ff-muted">Max KB (opt.)</label>
                <input id="signature-control-4" type="number" min="1" value={targetMaxKb} onChange={(e) => setTargetMaxKb(e.target.value)} className="ff-input" />
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <div className="flex justify-between text-xs text-slate-500 dark:text-ff-muted">
                  <span>Brightness</span>
                  <span>{brightness}%</span>
                </div>
                <input aria-label="Brightness" type="range" min="60" max="150" value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} className="mt-1 w-full accent-[#2563EB] dark:accent-ff-accent" />
              </div>
              <div>
                <div className="flex justify-between text-xs text-slate-500 dark:text-ff-muted">
                  <span>Contrast</span>
                  <span>{contrast}%</span>
                </div>
                <input aria-label="Contrast" type="range" min="60" max="180" value={contrast} onChange={(e) => setContrast(Number(e.target.value))} className="mt-1 w-full accent-[#2563EB] dark:accent-ff-accent" />
              </div>
              <div>
                <label htmlFor="signature-control-5" className="mb-1 block text-xs text-slate-500 dark:text-ff-muted">Output Format</label>
                <select id="signature-control-5" value={outputFormat} onChange={(e) => setOutputFormat(e.target.value)} className="ff-input">
                  <option value="image/jpeg">JPG</option>
                  <option value="image/png">PNG</option>
                </select>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-5 text-sm">
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" checked={blackAndWhite} onChange={event => setBlackAndWhite(event.target.checked)} />
                <span>Black and white conversion</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" checked={grayscale} onChange={(e) => setGrayscale(e.target.checked)} className="rounded accent-[#2563EB] dark:accent-ff-accent" />
                <span>Grayscale conversion</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" checked={whiteBackground} onChange={(e) => setWhiteBackground(e.target.checked)} className="rounded accent-[#2563EB] dark:accent-ff-accent" />
                <span>Force white background</span>
              </label>
            </div>

            <div className="mt-5">
              <button type="button" onClick={handleProcess} disabled={isProcessing} className="ff-btn-primary">
                <Sliders className="h-4 w-4" />
                <span>{isProcessing ? 'Processing...' : 'Resize Signature'}</span>
              </button>
            </div>
          </fieldset>
          <p className="text-sm text-slate-600 dark:text-ff-heading">Cropping, scaling and contrast adjustments can remove faint strokes. Review the output against your original before submitting it.</p>

          {errorInfo && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900 dark:border-ff-error-border dark:bg-ff-error-bg dark:text-ff-error">
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#DC2626] dark:text-ff-error" />
                <div>
                  <p className="font-semibold">{errorInfo.reason}</p>
                  {errorInfo.suggestions?.length > 0 && (
                    <ul className="mt-1 list-disc pl-5 text-xs">
                      {errorInfo.suggestions.map((s) => <li key={s}>{s}</li>)}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="grid gap-5 md:grid-cols-2">
            <div className="ff-card p-4">
              <div className="mb-2 flex justify-between text-xs font-semibold uppercase text-slate-500 dark:text-ff-muted">
                <span>Original Signature</span>
                <span>{source.width}×{source.height} px • {formatBytes(source.sizeBytes)}</span>
              </div>
              <div className="flex h-48 items-center justify-center rounded-lg bg-slate-100 p-3 dark:bg-ff-card">
                <img src={source.url} alt="Original signature" className="max-h-full max-w-full object-contain" />
              </div>
            </div>

            <div className="ff-card p-4">
              <div className="mb-2 flex justify-between text-xs font-semibold uppercase text-slate-500 dark:text-ff-muted">
                <span>Processed Signature</span>
                {result && (
                  <span className="text-[#16A34A] dark:text-ff-success">
                    {result.width}×{result.height} px • {formatBytes(result.actualBytes)}
                  </span>
                )}
              </div>
              <div className="flex h-48 items-center justify-center rounded-lg bg-slate-100 p-3 dark:bg-ff-card">
                {result ? (
                  <img src={result.url} alt="Processed signature" className="max-h-full max-w-full object-contain" />
                ) : (
                  <span className="text-xs text-slate-400 dark:text-ff-muted">Preview appears after processing</span>
                )}
              </div>
              {result && (
                <div className="mt-3 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#16A34A] dark:text-ff-success">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Validated: {formatBytes(result.actualBytes)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      downloadBlob(
                        result.blob,
                        `signature-formfit.${extensionForMime(result.mimeType)}`
                      )
                    }
                    className="ff-btn-primary w-full"
                  >
                    <Download className="h-4 w-4" />
                    <span>Download {extensionForMime(result.mimeType).toUpperCase()}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {cropOpen && source && (
        <ImageCropModal
          imageUrl={source.url}
          initialAspect={3 / 1}
          onCancel={() => setCropOpen(false)}
          onApply={(pixels) => {
            setResult(null);
            setCropArea(pixels);
            setCropOpen(false);
          }}
        />
      )}
    </ToolPageLayout>
  );
}
