import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Download, FileArchive, RotateCcw } from '../../components/common/icons';
import FileDropzone from '../../components/common/FileDropzone';
import ToolPageLayout from '../../components/tools/ToolPageLayout';
import useTaskGuard from '../../hooks/useTaskGuard';
import { addToast } from '../../store/uiSlice';
import { withDecodedImage } from '../../utils/batchImageUtils';
import { canvasToBlob, downloadBlob, extensionForMime, formatBytes, loadImageFromFile, renderImageToCanvas } from '../../utils/imageUtils';
import { WATERMARK_FONTS, WATERMARK_POSITIONS, applyWatermark } from '../../utils/watermarkUtils';
import { createZipBlob } from '../../utils/zipUtils';

const MAX_FILES = 20;
const ACCEPT = 'image/jpeg,image/png,image/webp,image/avif,image/gif,.heic,.heif';

export default function WatermarkPage() {
  const dispatch = useDispatch();
  const task = useTaskGuard();
  const logoTask = useTaskGuard();
  const [items, setItems] = useState([]);
  const [kind, setKind] = useState('text');
  const [text, setText] = useState('FormFit');
  const [font, setFont] = useState('sans');
  const [color, setColor] = useState('#FFFFFF');
  const [sizePercent, setSizePercent] = useState(6);
  const [opacity, setOpacity] = useState(55);
  const [angle, setAngle] = useState(0);
  const [position, setPosition] = useState('tile');
  const [marginPercent, setMarginPercent] = useState(4);
  const [format, setFormat] = useState('image/jpeg');
  const [quality, setQuality] = useState(90);
  const [logo, setLogo] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => () => { if (logo?.url) URL.revokeObjectURL(logo.url); }, [logo]);

  const clearOutputs = () => {
    setItems(prev => prev.map(({ file, id }) => ({ file, id, status: 'queued', error: '', result: null })));
  };

  const reset = () => {
    task.cancel();
    logoTask.cancel();
    setItems([]);
    setLogo(null);
    setBusy(false);
  };

  const handleFiles = (fileList) => {
    const files = (Array.isArray(fileList) ? fileList : [fileList]).filter(Boolean);
    if (items.length + files.length > MAX_FILES) {
      dispatch(addToast({ type: 'error', message: `Choose up to ${MAX_FILES} images per batch.` }));
      return;
    }
    setItems((prev) => [...prev, ...files.map((file) => ({ id: `${Date.now()}-${Math.random()}`, file, status: 'queued', error: '', result: null }))]);
  };

  const handleLogo = async (fileList) => {
    const file = Array.isArray(fileList) ? fileList[0] : fileList;
    if (!file) return;
    const token = logoTask.start();
    try {
      const loaded = await loadImageFromFile(file);
      if (!logoTask.current(token)) { URL.revokeObjectURL(loaded.url); return; }
      clearOutputs();
      setLogo({ ...loaded, name: file.name });
    } catch (err) {
      dispatch(addToast({ type: 'error', message: err.message }));
    }
  };

  const processAll = async () => {
    if (kind === 'logo' && !logo) {
      dispatch(addToast({ type: 'error', message: 'Choose a logo image first.' }));
      return;
    }
    logoTask.cancel();
    const token = task.start();
    setBusy(true);
    const settings = {
      kind, text, font, color, sizePercent, opacity, angle, position, marginPercent,
      logoImg: kind === 'logo' ? logo.img : null,
    };
    const queue = items.filter((item) => item.status !== 'done');
    for (const item of queue) {
      if (!task.current(token)) return;
      setItems((prev) => prev.map((p) => (p.id === item.id ? { ...p, status: 'processing', error: '' } : p)));
      try {
        const result = await withDecodedImage(item.file, async (loaded) => {
          let base; let marked;
          try {
            base = renderImageToCanvas(loaded.img, {
              backgroundColor: format === 'image/jpeg' ? '#FFFFFF' : null,
            });
            marked = applyWatermark(base, settings);
            const blob = await canvasToBlob(marked, format, quality / 100);
            return {
              blob,
              name: `${item.file.name.replace(/\.[^.]+$/, '')}-watermarked.${extensionForMime(format)}`,
              width: marked.width,
              height: marked.height,
              sourceBytes: loaded.sizeBytes,
            };
          } finally {
            if (base) base.width = base.height = 1;
            if (marked) marked.width = marked.height = 1;
          }
        });
        if (!task.current(token)) return;
        setItems((prev) => prev.map((p) => (p.id === item.id ? { ...p, status: 'done', result } : p)));
      } catch (err) {
        if (!task.current(token)) return;
        setItems((prev) => prev.map((p) => (p.id === item.id ? { ...p, status: 'failed', error: err.message } : p)));
      }
    }
    if (task.current(token)) {
      setBusy(false);
    }
  };

  const downloadZip = async () => {
    try {
      const entries = items.filter((i) => i.status === 'done').map((i) => ({ name: i.result.name, blob: i.result.blob }));
      const zip = await createZipBlob(entries);
      downloadBlob(zip, 'formfit-watermarked.zip');
    } catch (err) {
      dispatch(addToast({ type: 'error', message: err.message }));
    }
  };

  const doneCount = items.filter((i) => i.status === 'done').length;
  const gridLabel = (pos) => pos.replace('-', ' ');

  return (
    <ToolPageLayout
      title="Image Watermark Tool"
      description="Add text or logo watermarks, including tiled repeats, to one or more images locally in your browser."
      canonicalPath="/image-watermark"
      categoryLabel="Image Tools"
      categoryPath="/all-tools?category=image"
      instructions={[
        'Drop up to 20 images, then choose a text or logo watermark.',
        'Set size, opacity, angle, and either a 3×3 grid position or a tile repeat.',
        'Download each watermarked copy or export the batch as a ZIP. Originals are never modified.',
      ]}
      faqs={[
        { q: 'Are my photos uploaded to add a watermark?', a: 'No. Rendering, tiling, and ZIP export run locally in your browser.' },
        { q: 'Should I watermark passport or exam photos?', a: 'No. Application portals reject overlaid marks on official photos. Keep watermarks for portfolio, property, and proof images.' },
      ]}
      relatedSlugs={['photo-adjuster', 'rotate-and-flip-image', 'bulk-image-compressor', 'image-compressor']}
    >
      <div className="space-y-5">
        <FileDropzone accept={ACCEPT} multiple disabled={busy} onFilesSelected={handleFiles}
          title="Drop one or more images to watermark"
          hint={`Up to ${MAX_FILES} files. Runs locally in your browser. You can also paste (Ctrl+V).`} />
        {items.length > 0 && (
          <fieldset onChange={clearOutputs} disabled={busy} className="ff-card min-w-0 space-y-4 p-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="text-sm text-slate-600 dark:text-ff-heading">Watermark type
                <select aria-label="Watermark type" className="ff-input mt-1" value={kind} onChange={(e) => setKind(e.target.value)}>
                  <option value="text">Text</option>
                  <option value="logo">Logo image</option>
                </select>
              </label>
              {kind === 'text' ? (
                <>
                  <label className="text-sm text-slate-600 dark:text-ff-heading">Watermark text
                    <input aria-label="Watermark text" className="ff-input mt-1" value={text} onChange={(e) => setText(e.target.value)} />
                  </label>
                  <label className="text-sm text-slate-600 dark:text-ff-heading">Font
                    <select aria-label="Watermark font" className="ff-input mt-1" value={font} onChange={(e) => setFont(e.target.value)}>
                      {Object.entries(WATERMARK_FONTS).map(([key, label]) => (
                        <option key={key} value={key}>{key === 'sans' ? 'Sans (Arial)' : key === 'serif' ? 'Serif (Georgia)' : key === 'mono' ? 'Mono (Courier)' : 'Trebuchet'}</option>
                      ))}
                    </select>
                  </label>
                  <label className="text-sm text-slate-600 dark:text-ff-heading">Color
                    <input aria-label="Watermark color" type="color" value={color}
                      onChange={(e) => setColor(e.target.value)} className="mt-1 block h-9 w-16 cursor-pointer rounded border border-slate-300 dark:border-ff-border" />
                  </label>
                </>
              ) : (
                <div className="sm:col-span-2">
                  <span className="text-sm text-slate-600 dark:text-ff-heading">Logo image (transparent PNG works best)</span>
                  <div className="mt-1">
                    <FileDropzone accept="image/png,image/webp,image/jpeg" paste={false} onFilesSelected={handleLogo}
                      title={logo ? `Logo: ${logo.name}` : 'Choose logo image'} hint="" />
                  </div>
                </div>
              )}
              <label className="text-sm text-slate-600 dark:text-ff-heading">Size ({sizePercent}% of shorter side)
                <input aria-label="Watermark size" type="range" min="2" max="30" value={sizePercent}
                  onChange={(e) => setSizePercent(Number(e.target.value))} className="mt-2 w-full accent-[#2563EB] dark:accent-ff-accent" />
              </label>
              <label className="text-sm text-slate-600 dark:text-ff-heading">Opacity ({opacity}%)
                <input aria-label="Watermark opacity" type="range" min="5" max="100" value={opacity}
                  onChange={(e) => setOpacity(Number(e.target.value))} className="mt-2 w-full accent-[#2563EB] dark:accent-ff-accent" />
              </label>
              <label className="text-sm text-slate-600 dark:text-ff-heading">Angle ({angle}°)
                <input aria-label="Watermark angle" type="range" min="-45" max="45" value={angle}
                  onChange={(e) => setAngle(Number(e.target.value))} className="mt-2 w-full accent-[#2563EB] dark:accent-ff-accent" />
              </label>
              <label className="text-sm text-slate-600 dark:text-ff-heading">Position
                <select aria-label="Watermark position" className="ff-input mt-1" value={position} onChange={(e) => setPosition(e.target.value)}>
                  <option value="tile">Tile repeat</option>
                  {WATERMARK_POSITIONS.map((pos) => <option key={pos} value={pos}>{gridLabel(pos)}</option>)}
                </select>
              </label>
              <label className="text-sm text-slate-600 dark:text-ff-heading">Edge margin ({marginPercent}%)
                <input aria-label="Edge margin" type="range" min="0" max="20" value={marginPercent}
                  onChange={(e) => setMarginPercent(Number(e.target.value))} className="mt-2 w-full accent-[#2563EB] dark:accent-ff-accent" />
              </label>
              <label className="text-sm text-slate-600 dark:text-ff-heading">Output format
                <select aria-label="Output format" className="ff-input mt-1" value={format} onChange={(e) => setFormat(e.target.value)}>
                  <option value="image/jpeg">JPG</option>
                  <option value="image/webp">WebP</option>
                  <option value="image/png">PNG</option>
                </select>
              </label>
              <label className="text-sm text-slate-600 dark:text-ff-heading">Quality ({quality}%)
                <input aria-label="Output quality" type="range" min="10" max="100" value={quality} disabled={format === 'image/png'}
                  onChange={(e) => setQuality(Number(e.target.value))} className="mt-2 w-full accent-[#2563EB] dark:accent-ff-accent" />
              </label>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={processAll} className="ff-btn-primary" disabled={busy}>
                {busy ? 'Watermarking…' : 'Apply watermark'}
              </button>
              <button type="button" onClick={downloadZip} className="ff-btn-secondary" disabled={busy || !doneCount}>
                <FileArchive className="h-4 w-4" /> Download all as ZIP ({doneCount})
              </button>
              <button type="button" onClick={reset} className="ff-btn-secondary" disabled={busy}>
                <RotateCcw className="h-4 w-4" /> Reset
              </button>
            </div>
          </fieldset>
        )}
        {items.length > 0 && (
          <ul className="space-y-2">
            {items.map((item) => (
              <li key={item.id} className="ff-card flex flex-wrap items-center gap-3 p-3 text-sm">
                <span className="min-w-0 flex-1 truncate font-medium text-slate-900 dark:text-ff-heading">{item.file.name}</span>
                <span className="text-xs text-slate-500 dark:text-ff-muted">
                  {item.status === 'done' && `${formatBytes(item.result.blob.size)} · ${item.result.width}×${item.result.height} px`}
                  {item.status === 'processing' && 'Watermarking…'}
                  {item.status === 'queued' && 'Queued'}
                  {item.status === 'failed' && 'Failed'}
                </span>
                {item.status === 'done' && (
                  <button type="button" className="ff-btn-secondary px-3 py-1.5 text-xs"
                    onClick={() => downloadBlob(item.result.blob, item.result.name)}>
                    <Download className="h-3.5 w-3.5" /> Download
                  </button>
                )}
                {item.status === 'failed' && <span role="alert" className="w-full text-xs text-red-600 dark:text-ff-error">{item.error}</span>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </ToolPageLayout>
  );
}
