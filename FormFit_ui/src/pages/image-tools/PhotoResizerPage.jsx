import { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import {
  AlertTriangle,
  CheckCircle2,
  Crop,
  Download,
  FlipHorizontal,
  FlipVertical,
  Lock,
  RotateCw,
  RotateCcw,
  Sliders,
  Unlock,
} from '../../components/common/icons';
import FileDropzone from '../../components/common/FileDropzone';
import ImageCropModal from '../../components/tools/ImageCropModal';
import ImageComparison from '../../components/tools/ImageComparison';
import ToolPageLayout from '../../components/tools/ToolPageLayout';
import { addToast } from '../../store/uiSlice';
import { compressToTargetRange } from '../../utils/compressionUtils';
import {
  convertPixelsToUnit,
  convertUnitToPixels,
  downloadBlob,
  extensionForMime,
  formatBytes,
  loadImageFromFile,
} from '../../utils/imageUtils';
import { validateGeneratedOutput } from '../../utils/validationUtils';
import useTaskGuard from '../../hooks/useTaskGuard';
import { readByteRange, readDimensions, quarterTurnDimensions } from '../../utils/imageInputs';

import { fileSizeTools } from '../../features/foundation/catalog';
const TARGET_PRESETS_KB = fileSizeTools.map(tool => tool.kb);

export default function PhotoResizerPage({
  slug = 'photo-resizer',
  title = 'Photo Resizer',
  description = 'Resize and compress photos by pixels, cm, inch, DPI, and target KB size directly in your browser.',
  canonicalPath = '/photo-resizer',
  defaultMaxKb = '',
  defaultMinKb = '',
  compressorOnly = false,
}) {
  const dispatch = useDispatch();
  const task = useTaskGuard();
  const processing = useRef(false);

  const [source, setSource] = useState(null);
  const [percent, setPercent] = useState('100');
  const [unit, setUnit] = useState('px');
  const [dpi, setDpi] = useState(300);
  const [widthInput, setWidthInput] = useState('');
  const [heightInput, setHeightInput] = useState('');
  const [lockAspect, setLockAspect] = useState(true);
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [cropArea, setCropArea] = useState(null);
  const [cropModalOpen, setCropModalOpen] = useState(false);

  const [minKb, setMinKb] = useState(defaultMinKb ? String(defaultMinKb) : '');
  const [maxKb, setMaxKb] = useState(defaultMaxKb ? String(defaultMaxKb) : '');
  const [quality, setQuality] = useState(88);
  const [sizeUnit, setSizeUnit] = useState('KB');
  const [outputFormat, setOutputFormat] = useState('image/jpeg');

  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState(null);
  const [errorInfo, setErrorInfo] = useState(null);

  useEffect(() => {
    setMinKb(defaultMinKb ? String(defaultMinKb) : '');
    setMaxKb(defaultMaxKb ? String(defaultMaxKb) : '');
    setSizeUnit('KB');
    setResult(null);
    setErrorInfo(null);
  }, [defaultMinKb, defaultMaxKb, slug]);

  useEffect(() => {
    return () => {
      if (source?.url) URL.revokeObjectURL(source.url);
    };
  }, [source]);

  useEffect(() => {
    return () => {
      if (result?.url) URL.revokeObjectURL(result.url);
    };
  }, [result]);

  const handleFileSelected = async (file) => {
    const token = task.start();
    try {
      const loaded = await loadImageFromFile(file);
      if (!task.current(token)) { URL.revokeObjectURL(loaded.url); return; }
      setPercent('100');
      setSource(loaded);
      setCropArea(null);
      setRotation(0);
      setFlipH(false);
      setFlipV(false);
      setResult(null);
      setErrorInfo(null);

      setWidthInput(String(convertPixelsToUnit(loaded.width, unit, dpi)));
      setHeightInput(String(convertPixelsToUnit(loaded.height, unit, dpi)));
    } catch (err) {
      if (!task.current(token)) return;
      dispatch(addToast({ type: 'error', message: err.message }));
    }
  };

  const effectiveSourceAspect = useMemo(() => {
    if (!source) return 1;
    const baseW = cropArea ? cropArea.width : source.width;
    const baseH = cropArea ? cropArea.height : source.height;
    const dimensions = quarterTurnDimensions(baseW, baseH, rotation);
    return dimensions.width / dimensions.height;
  }, [source, cropArea, rotation]);

  function applyScale() {
    const base = quarterTurnDimensions(cropArea?.width || source.width, cropArea?.height || source.height, rotation);
    const scale = dimension => String(Math.max(1,Math.round(dimension * Number(percent) / 100)));
    setUnit('px');
    setWidthInput(scale(base.width));
    setHeightInput(scale(base.height));
    setResult(null);
  }

  const handleUnitChange = (nextUnit) => {
    const pxW = convertUnitToPixels(widthInput, unit, dpi) || source?.width || 0;
    const pxH = convertUnitToPixels(heightInput, unit, dpi) || source?.height || 0;
    setUnit(nextUnit);
    if (pxW && pxH) {
      setWidthInput(String(convertPixelsToUnit(pxW, nextUnit, dpi)));
      setHeightInput(String(convertPixelsToUnit(pxH, nextUnit, dpi)));
    }
  };

  const handleWidthChange = (val) => {
    setWidthInput(val);
    if (lockAspect && val && Number(val) > 0) {
      const pxW = convertUnitToPixels(val, unit, dpi);
      const pxH = Math.max(1, Math.round(pxW / effectiveSourceAspect));
      setHeightInput(String(convertPixelsToUnit(pxH, unit, dpi)));
    }
  };

  const handleHeightChange = (val) => {
    setHeightInput(val);
    if (lockAspect && val && Number(val) > 0) {
      const pxH = convertUnitToPixels(val, unit, dpi);
      const pxW = Math.max(1, Math.round(pxH * effectiveSourceAspect));
      setWidthInput(String(convertPixelsToUnit(pxW, unit, dpi)));
    }
  };

  const handleProcess = async () => {
    if (!source || processing.current) return;
    processing.current = true;
    const token = task.start();
    setIsProcessing(true);
    setErrorInfo(null);
    setResult(null);

    try {
      const { targetWidth: targetPxW, targetHeight: targetPxH } = compressorOnly
        ? { targetWidth: null, targetHeight: null }
        : readDimensions(widthInput, heightInput, unit, dpi);
      const { minBytes, maxBytes } = readByteRange(minKb, maxKb, sizeUnit);

      const compressed = await compressToTargetRange({
        sourceImg: source.img,
        cropArea,
        rotation,
        flipH,
        flipV,
        targetWidth: targetPxW,
        targetHeight: targetPxH,
        mimeType: outputFormat,
        minBytes,
        maxBytes,
        initialQuality: quality / 100,
      });

      if (!task.current(token)) return;
      if (!compressed.achievable) {
        setErrorInfo({
          reason: compressed.reason,
          suggestions: compressed.suggestions || [],
        });
        return;
      }

      const validation = validateGeneratedOutput({
        blob: compressed.blob,
        width: compressed.width,
        height: compressed.height,
        mimeType: compressed.mimeType,
        minBytes: minBytes || null,
        maxBytes,
      });

      if (!validation.valid) {
        setErrorInfo({
          reason: validation.errors.join(' '),
          suggestions: ['Adjust target dimensions or file-size limits and try again.'],
        });
        return;
      }

      const url = URL.createObjectURL(compressed.blob);
      const savingsPct = ((source.sizeBytes - compressed.actualBytes) / source.sizeBytes) * 100;

      setResult({
        blob: compressed.blob,
        url,
        width: compressed.width,
        height: compressed.height,
        actualBytes: compressed.actualBytes,
        mimeType: compressed.mimeType,
        qualityUsed: compressed.qualityUsed,
        warnings: compressed.warnings || [],
        savingsPct: Number(savingsPct.toFixed(1)),
      });
      dispatch(addToast({ type: 'success', message: 'Image processed and validated!' }));
    } catch (err) {
      if (!task.current(token)) return;
      setErrorInfo({
        reason: err.message || 'Processing failed.',
        suggestions: ['Check your input dimensions and try another image.'],
      });
    } finally {
      processing.current = false;
      if (task.current(token)) setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!result?.blob) return;
    const baseName = (source?.name || 'formfit-image').replace(/\.[^.]+$/, '');
    const ext = extensionForMime(result.mimeType);
    downloadBlob(result.blob, `${baseName}-formfit.${ext}`);
  };

  const handleReset = () => {
    task.cancel();
    setIsProcessing(false);
    setSource(null);
    setResult(null);
    setErrorInfo(null);
    setCropArea(null);
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setCropModalOpen(false);
    setWidthInput('');
    setHeightInput('');
  };

  return (
    <ToolPageLayout
      title={title}
      description={description}
      canonicalPath={canonicalPath}
      categoryLabel="Image Tools"
      categoryPath="/all-tools?category=image"
      instructions={[
        'Upload or drag-and-drop a JPG, PNG, or WebP photograph from your phone or computer.',
        'Set desired dimensions (pixels, cm, or inches at 200/300 DPI) and optional min/max KB target.',
        'Crop, rotate, or flip if needed, then click Process & Validate.',
        'Check the actual output size and dimensions before downloading. Here 1 KB is 1,024 bytes and 1 MB is 1,024 KB.',
      ]}
      examples={[
        'Practice example only: resize a portrait to 200 × 230 px with a custom JPG byte limit. This is not an official examination requirement.',
        'Practice with a signature scan at custom dimensions; verify that faint strokes remain visible.',
        'For certificate scans, choose dimensions and byte limits from the actual application instructions.',
      ]}
      faqs={[
        {
          q: 'Why can a PNG not always be compressed to 20 KB?',
          a: 'PNG is a lossless format and ignores quality sliders. For strict 10–50 KB limits, choose JPG or WebP or reduce pixel dimensions.',
        },
        {
          q: 'Are my photos uploaded to FormFit?',
          a: 'No. All resizing, cropping, and compression happen inside your browser.',
        },
      ]}
      relatedSlugs={[
        'signature-resizer',
        'resize-image-to-20kb',
        'resize-image-to-50kb',
        'passport-photo-maker',
        'image-compressor',
      ]}
    >
      {!source ? (
        <FileDropzone
          accept="image/jpeg,image/jpg,image/png,image/webp"
          onFilesSelected={handleFileSelected}
          maxSizeLabel="Supports JPG, JPEG, PNG, WebP (up to 50 MB)"
        />
      ) : (
        <div className="space-y-6">
          {/* Controls Card */}
          <fieldset disabled={isProcessing} onChange={() => setResult(null)} className="ff-card min-w-0 p-5 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-ff-border">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setCropModalOpen(true)}
                  className="ff-btn-secondary px-3 py-1.5 text-xs"
                >
                  <Crop className="h-3.5 w-3.5" />
                  <span>{cropArea ? 'Edit Crop' : 'Crop'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setRotation((r) => (r + 90) % 360); setResult(null); if (lockAspect) { setWidthInput(heightInput); setHeightInput(widthInput); } }}
                  className="ff-btn-secondary px-3 py-1.5 text-xs"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  <span>Rotate 90°</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setFlipH((v) => !v); setResult(null); }}
                  className="ff-btn-secondary px-3 py-1.5 text-xs"
                >
                  <FlipHorizontal className="h-3.5 w-3.5" />
                  <span>Flip H</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setFlipV((v) => !v); setResult(null); }}
                  className="ff-btn-secondary px-3 py-1.5 text-xs"
                >
                  <FlipVertical className="h-3.5 w-3.5" />
                  <span>Flip V</span>
                </button>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#DC2626] dark:text-ff-error dark:hover:text-ff-error"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Choose Different Image</span>
              </button>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {!compressorOnly && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-900 dark:text-ff-heading">
                      Dimensions &amp; Units
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (!lockAspect && Number(widthInput) > 0) {
                          const pixels = convertUnitToPixels(widthInput, unit, dpi);
                          setHeightInput(String(convertPixelsToUnit(Math.max(1, Math.round(pixels / effectiveSourceAspect)), unit, dpi)));
                        }
                        setLockAspect(value => !value);
                        setResult(null);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] dark:text-ff-link"
                    >
                      {lockAspect ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                      <span>{lockAspect ? 'Aspect Locked' : 'Aspect Unlocked'}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    <div>
                      <label htmlFor="photo-control-1" className="mb-1 block text-xs text-slate-500 dark:text-ff-muted">Width</label>
                      <input id="photo-control-1"
                        type="number"
                        step="any"
                        min="1"
                        value={widthInput}
                        onChange={(e) => handleWidthChange(e.target.value)}
                        className="ff-input"
                      />
                    </div>
                    <div>
                      <label htmlFor="photo-control-2" className="mb-1 block text-xs text-slate-500 dark:text-ff-muted">Height</label>
                      <input id="photo-control-2"
                        type="number"
                        step="any"
                        min="1"
                        value={heightInput}
                        onChange={(e) => handleHeightChange(e.target.value)}
                        className="ff-input"
                      />
                    </div>
                    <div>
                      <label htmlFor="photo-control-3" className="mb-1 block text-xs text-slate-500 dark:text-ff-muted">Unit</label>
                      <select id="photo-control-3"
                        value={unit}
                        onChange={(e) => handleUnitChange(e.target.value)}
                        className="ff-input"
                      >
                        <option value="px">px</option>
                        <option value="cm">cm</option>
                        <option value="inch">inch</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-end gap-2">
                    <label className="min-w-0 text-xs">Scale original or crop (%)
                      <input className="ff-input mt-1" type="number" min="1" max="400" value={percent}
                        onChange={e => setPercent(e.target.value)} />
                    </label>
                    <button type="button" className="ff-btn-secondary shrink-0" disabled={!(percent >= 1 && percent <= 400)}
                      onClick={applyScale}>Apply %</button>
                  </div>
                  {unit !== 'px' && (
                    <div>
                      <label htmlFor="photo-control-4" className="mb-1 block text-xs text-slate-500 dark:text-ff-muted">Print DPI</label>
                      <select id="photo-control-4"
                        value={dpi}
                        onChange={(e) => setDpi(Number(e.target.value))}
                        className="ff-input"
                      >
                        <option value={96}>96 DPI (Screen)</option>
                        <option value={150}>150 DPI</option>
                        <option value={200}>200 DPI</option>
                        <option value={300}>300 DPI (High Quality Print)</option>
                      </select>
                    </div>
                  )}
                  <p className="text-sm text-slate-500 dark:text-ff-muted">DPI converts print dimensions to pixels. It does not certify compliance or set the file’s resolution metadata.</p>
                </div>
              )}

              <div className="space-y-3">
                <span className="block text-sm font-semibold text-slate-900 dark:text-ff-heading">
                  File Size &amp; Format
                </span>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  <div>
                    <label htmlFor="photo-control-5" className="mb-1 block text-xs text-slate-500 dark:text-ff-muted">Min {sizeUnit} (opt.)</label>
                    <input id="photo-control-5"
                      type="number"
                      min="0"
                      placeholder="e.g. 10"
                      value={minKb}
                      onChange={(e) => setMinKb(e.target.value)}
                      className="ff-input"
                    />
                  </div>
                  <div>
                    <label htmlFor="photo-control-6" className="mb-1 block text-xs text-slate-500 dark:text-ff-muted">Max {sizeUnit} (opt.)</label>
                    <input id="photo-control-6"
                      type="number"
                      min="1"
                      placeholder="e.g. 50"
                      value={maxKb}
                      onChange={(e) => setMaxKb(e.target.value)}
                      className="ff-input"
                    />
                  </div>
                  <div>
                    <label htmlFor="photo-control-7" className="mb-1 block text-xs text-slate-500 dark:text-ff-muted">Format</label>
                    <select id="photo-control-7"
                      value={outputFormat}
                      onChange={(e) => setOutputFormat(e.target.value)}
                      className="ff-input"
                    >
                      <option value="image/jpeg">JPG</option>
                      <option value="image/png">PNG</option>
                      <option value="image/webp">WebP</option>
                    </select>
                  </div>
                </div>

                {/* Quick target KB chips */}
                <label className="block text-sm">File-size unit
                  <select className="ff-input mt-1" value={sizeUnit} onChange={event => {
                    const next = event.target.value;
                    const factor = next === 'MB' ? 1 / 1024 : 1024;
                    setMinKb(value => value === '' ? '' : String(Number(value) * factor));
                    setMaxKb(value => value === '' ? '' : String(Number(value) * factor));
                    setSizeUnit(next);
                  }}><option>KB</option><option>MB</option></select>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {TARGET_PRESETS_KB.map((kb) => (
                    <button
                      key={kb}
                      type="button"
                      onClick={() => { setSizeUnit('KB'); setMinKb(value => value && sizeUnit === 'MB' ? String(Number(value) * 1024) : value); setMaxKb(String(kb)); setResult(null); }}
                      className={`rounded-md px-2 py-1 text-[11px] font-medium ${
                        Number(maxKb) * (sizeUnit === 'MB' ? 1024 : 1) === kb
                          ? 'bg-[#2563EB] text-white dark:bg-ff-button'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-ff-card dark:text-ff-heading dark:hover:bg-ff-hover'
                      }`}
                    >
                      ≤ {kb === 1024 ? '1 MB' : `${kb} KB`}
                    </button>
                  ))}
                </div>

                {outputFormat !== 'image/png' && (
                  <div>
                    <div className="flex justify-between text-xs text-slate-500 dark:text-ff-muted">
                      <span>Initial Quality</span>
                      <span>{quality}%</span>
                    </div>
                    <input
                      aria-label="Initial quality" type="range"
                      min="10"
                      max="100"
                      value={quality}
                      onChange={(e) => setQuality(Number(e.target.value))}
                      className="mt-1 w-full accent-[#2563EB] dark:accent-ff-accent"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleProcess}
                disabled={isProcessing}
                className="ff-btn-primary px-6 py-2.5"
              >
                <Sliders className="h-4 w-4" />
                <span>{isProcessing ? 'Processing...' : 'Process & Validate'}</span>
              </button>
              <button type="button" onClick={handleReset} className="ff-btn-secondary">
                Reset
              </button>
            </div>
          </fieldset>

          {/* Error / Impossibility Notice */}
          {errorInfo && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900 dark:border-ff-error-border dark:bg-ff-error-bg dark:text-ff-error"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#DC2626] dark:text-ff-error" />
                <div>
                  <p className="font-semibold">Target Constraints Cannot Be Satisfied</p>
                  <p className="mt-1">{errorInfo.reason}</p>
                  {errorInfo.suggestions?.length > 0 && (
                    <ul className="mt-2 list-disc pl-5 text-xs">
                      {errorInfo.suggestions.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Previews */}
          <div className="grid gap-5 md:grid-cols-2">
            <div className="ff-card p-4">
              <div className="mb-3 flex items-center justify-between text-xs font-semibold uppercase text-slate-500 dark:text-ff-muted">
                <span>Original</span>
                <span>
                  {source.width} × {source.height} px • {formatBytes(source.sizeBytes)}
                </span>
              </div>
              <div className="flex h-64 items-center justify-center overflow-hidden rounded-lg bg-slate-100 dark:bg-ff-card">
                <img
                  src={source.url}
                  alt="Original upload preview"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
            </div>

            <div className="ff-card p-4">
              <div className="mb-3 flex items-center justify-between text-xs font-semibold uppercase text-slate-500 dark:text-ff-muted">
                <span>Processed Output</span>
                {result ? (
                  <span className="text-[#16A34A] dark:text-ff-success">
                    {result.width} × {result.height} px • {formatBytes(result.actualBytes)}
                  </span>
                ) : (
                  <span>Pending processing</span>
                )}
              </div>
              <div className="flex h-64 items-center justify-center overflow-hidden rounded-lg bg-slate-100 dark:bg-ff-card">
                {result ? (
                  compressorOnly ? <ImageComparison before={source.url} after={result.url} /> : <img
                    src={result.url}
                    alt="Processed output preview"
                    className="max-h-full max-w-full object-contain"
                  />
                ) : (
                  <p className="text-xs text-slate-400 dark:text-ff-muted">
                    Click &ldquo;Process &amp; Validate&rdquo; to generate verified output
                  </p>
                )}
              </div>

              {result && (
                <div className="mt-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-900 dark:bg-ff-success-bg dark:text-ff-success">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <CheckCircle2 className="h-4 w-4 text-[#16A34A] dark:text-ff-success" />
                      Validated: {formatBytes(result.actualBytes)} ({result.width}×{result.height} px)
                    </span>
                    <span>
                      {result.savingsPct >= 0
                        ? `${result.savingsPct}% smaller`
                        : `${Math.abs(result.savingsPct)}% larger`}
                    </span>
                  </div>

                  {result.warnings.map((w) => (
                    <p key={w} className="text-xs text-amber-600 dark:text-ff-warning">
                      Note: {w}
                    </p>
                  ))}

                  <button type="button" onClick={handleDownload} className="ff-btn-primary w-full">
                    <Download className="h-4 w-4" />
                    <span>
                      Download {extensionForMime(result.mimeType).toUpperCase()} ({formatBytes(result.actualBytes)})
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {cropModalOpen && source && (
        <ImageCropModal
          imageUrl={source.url}
          onCancel={() => setCropModalOpen(false)}
          onApply={(pixels) => {
            setResult(null);
            setCropArea(pixels);
            if (pixels) {
              const dimensions = quarterTurnDimensions(pixels.width, pixels.height, rotation);
              setWidthInput(String(convertPixelsToUnit(dimensions.width, unit, dpi)));
              setHeightInput(String(convertPixelsToUnit(dimensions.height, unit, dpi)));
            }
            setCropModalOpen(false);
          }}
        />
      )}
    </ToolPageLayout>
  );
}
