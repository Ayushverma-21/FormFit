import { useCallback, useEffect, useRef, useState } from 'react';
import Cropper from 'react-easy-crop';
import { Check, X, ZoomIn } from '../common/icons';

const ASPECT_PRESETS = [
  { label: '4:3', value: 4 / 3 },
  { label: '1:1 Square', value: 1 },
  { label: '3.5 : 4.5', value: 3.5 / 4.5 },
  { label: '3:4 Portrait', value: 3 / 4 },
  { label: '4:3 Landscape', value: 4 / 3 },
  { label: '3:1 Signature', value: 3 / 1 },
];

export default function ImageCropModal({ imageUrl, onCancel, onApply, initialAspect, fixedAspect = false, portraitGuide = false }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [aspect, setAspect] = useState(initialAspect || 4 / 3);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const dialog = useRef(null);
  const cancel = useRef(onCancel);
  cancel.current = onCancel;
  useEffect(() => {
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.current?.querySelector('button')?.focus();
    const keydown = event => {
      if (event.key === 'Escape') { event.preventDefault(); cancel.current(); }
      if (event.key !== 'Tab') return;
      const controls = [...dialog.current.querySelectorAll('button:not(:disabled), input:not(:disabled), select:not(:disabled), [tabindex="0"]')];
      const first = controls[0], last = controls.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', keydown);
    return () => { document.removeEventListener('keydown', keydown); document.body.style.overflow = overflow; previous?.focus(); };
  }, []);

  const onCropComplete = useCallback((_croppedArea, pixels) => {
    setCroppedAreaPixels(pixels);
  }, []);

  return (
    <div
      role="dialog"
      ref={dialog}
      aria-modal="true"
      aria-label="Crop Image"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
    >
      <div className="flex max-h-[95dvh] w-full max-w-2xl flex-col overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-ff-border dark:bg-ff-card">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-ff-border">
          <h3 className="text-base font-semibold text-slate-900 dark:text-ff-heading">
            Crop Selection
          </h3>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg p-1.5 text-slate-500 dark:text-ff-muted hover:bg-slate-100 dark:hover:bg-ff-hover"
            aria-label="Close crop dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="relative h-80 w-full shrink-0 bg-slate-900 sm:h-96">
          <Cropper
            classes={portraitGuide ? { cropAreaClassName: 'ff-portrait-guide' } : undefined}
            showGrid={!portraitGuide}
            image={imageUrl}
            crop={crop}
            zoom={zoom}
            aspect={aspect}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={onCropComplete}
          />
        </div>

        <div className="space-y-4 p-5">
          {!fixedAspect && <div className="flex flex-wrap gap-2">
            {ASPECT_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => { setCroppedAreaPixels(null); setAspect(preset.value); }}
                aria-pressed={aspect === preset.value}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                  aspect === preset.value
                    ? 'bg-[#2563EB] text-white dark:bg-ff-button'
                    : 'border border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-ff-border dark:text-ff-heading dark:hover:bg-ff-hover'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>}

          <div className="flex items-center gap-3">
            <ZoomIn className="h-4 w-4 text-slate-500 dark:text-ff-muted" />
            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              aria-label="Crop zoom"
              className="w-full accent-[#2563EB] dark:accent-ff-accent"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={onCancel} className="ff-btn-secondary">
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onApply(croppedAreaPixels)}
              disabled={!croppedAreaPixels}
              className="ff-btn-primary"
            >
              <Check className="h-4 w-4" />
              <span>Apply Crop</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
