import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Download, ArrowUp, X } from 'lucide-react';
import FileDropzone from '../../components/common/FileDropzone';
import ToolPageLayout from '../../components/tools/ToolPageLayout';
import useTaskGuard from '../../hooks/useTaskGuard';
import { downloadBlob, formatBytes } from '../../utils/imageUtils';
import { createCollage, processImage } from '../../utils/imageStudio';
import { createZipBlob } from '../../utils/zipUtils';
import ImageColorPicker from './ImageColorPicker';

function Preview({ result }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    const next = URL.createObjectURL(result.blob);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [result]);
  return <img src={url || undefined} alt={result.name} className="mx-auto max-h-96 max-w-full rounded-lg" />;
}

export default function ImageStudioPage({ slug }) {
  const { t, i18n } = useTranslation('foundation');
  const text = (en, hi) => i18n.resolvedLanguage === 'hi' ? hi : en;
  const bulk = slug === 'bulk-image-resizer', collage = slug === 'collage-maker';
  const picker = slug === 'color-picker', meme = slug === 'meme-generator';
  const enlarge = slug === 'image-enlarger', svg = slug === 'svg-converter', vector = slug === 'png-to-svg';
  const limit = bulk ? 20 : collage ? 9 : 1;
  const [files, setFiles] = useState([]);
  const [results, setResults] = useState([]);
  const [preview, setPreview] = useState(0);
  const [options, setOptions] = useState({
    percent: enlarge ? 200 : bulk ? 50 : 100, unit: '%', width: 1200,
    columns: 2, gap: 12, color: '#ffffff', top: '', bottom: '', mime: 'image/png',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const guard = useTaskGuard();
  const title = t(slug + '.0');

  function resetOutput() {
    guard.cancel();
    setBusy(false);
    setResults([]);
    setPreview(0);
    setError('');
  }

  function select(next) {
    resetOutput();
    if (next.some(file => !file.size)) {
      setError(text('Remove empty files and try again.', 'खाली फ़ाइलें हटाकर फिर से कोशिश करें।'));
      return;
    }
    if (next.length > limit || next.reduce((sum, file) => sum + file.size, 0) > (svg ? 1 : 50) * 1024 * 1024) {
      setError(text('Selection exceeds the file count or size limit.', 'फ़ाइलों की संख्या या आकार सीमा से अधिक है।'));
      return;
    }
    setFiles(next);
  }

  function field(name) {
    return {
      className: 'ff-input mt-2', value: options[name],
      onChange: event => { resetOutput(); setOptions({ ...options, [name]: event.target.value }); },
    };
  }

  async function run(event) {
    event.preventDefault();
    resetOutput();
    const token = guard.start();
    const current = () => guard.current(token);
    setBusy(true);
    try {
      const output = [];
      let bytes = 0;
      if (collage) output.push(await createCollage(files, options, current));
      else for (const [index, file] of files.entries()) {
        const item = await processImage(file, slug, options);
        if (!current()) return;
        bytes += item.blob.size;
        if (bulk && bytes > 100 * 1024 * 1024) throw new Error(text('Output exceeds 100 MB. Try fewer images.', 'आउटपुट 100 MB से बड़ा है। कम इमेज चुनें।'));
        if (bulk) item.name = (index + 1) + '-' + item.name;
        output.push(item);
      }
      if (current()) setResults(output);
    } catch (err) {
      if (current()) setError(err.message);
    } finally { if (current()) setBusy(false); }
  }

  async function zip() {
    const token = guard.start();
    setBusy(true);
    try {
      const blob = await createZipBlob(results);
      if (guard.current(token)) downloadBlob(blob, 'formfit-resized.zip');
    } catch (err) {
      if (guard.current(token)) setError(err.message);
    } finally { if (guard.current(token)) setBusy(false); }
  }

  return <ToolPageLayout title={title} description={t(slug + '.1')} canonicalPath={'/' + slug}
    relatedSlugs={['bulk-image-resizer', 'color-picker', 'collage-maker', 'image-enlarger'].filter(s => s !== slug)}>
    <div className="space-y-5">
      <FileDropzone disabled={busy} multiple={limit > 1} onFilesSelected={input => select(limit > 1 ? [...files, ...input] : [input])}
        accept={svg ? 'image/svg+xml' : vector ? 'image/png' : 'image/jpeg,image/png,image/webp'}
        title={text('Choose or drop images', 'इमेज चुनें या यहाँ छोड़ें')}
        hint={svg ? text('Static SVG without scripts, styles or external references', 'बिना स्क्रिप्ट, स्टाइल या बाहरी संदर्भ वाला SVG') : vector ? 'PNG' : 'JPG · PNG · WebP'}
        maxSizeLabel={svg ? '1 MB' : text('Up to ' + limit + ' · 50 MB total · On your device', 'अधिकतम ' + limit + ' · कुल 50 MB · आपके डिवाइस पर')} />
      {files.length > 0 && <div className="ff-card space-y-4 p-5">
        <ul className="space-y-2">{files.map((file, index) => <li key={index} className="flex items-center gap-2 text-sm">
          <span className="min-w-0 flex-1 break-all">{file.name} · {formatBytes(file.size)}</span>
          {collage && index > 0 && <button className="ff-btn-secondary" type="button" aria-label={text('Move up ', 'ऊपर करें ') + file.name}
            onClick={() => { const next = [...files]; next.splice(index, 1); next.splice(index - 1, 0, file); select(next); }}><ArrowUp size={16} /></button>}
          <button type="button" className="ff-btn-secondary" aria-label={text('Remove ', 'हटाएँ ') + file.name} onClick={() => select(files.filter((_, i) => i !== index))}><X size={16} /></button>
        </li>)}</ul>
        {picker ? <ImageColorPicker file={files[0]} text={text} /> :
          <form onSubmit={run}>
            <fieldset disabled={busy} className="grid min-w-0 gap-4 text-sm font-medium sm:grid-cols-2">
              {bulk && <label>{text('Resize by', 'आकार बदलें')}<select {...field('unit')}><option value="%">%</option><option value="px">{text('Width (px)', 'चौड़ाई (px)')}</option></select></label>}
              {(bulk || enlarge || svg) && (options.unit === 'px'
                ? <label>{text('Width (px)', 'चौड़ाई (px)')}<input type="number" required min="1" max="12000" {...field('width')} /></label>
                : <label>{text('Scale (%)', 'स्केल (%)')}<input type="number" required min={enlarge ? 101 : 1} max="400" {...field('percent')} /></label>)}
              {collage && <>
                <p className="sm:col-span-2">{text('Choose at least two photos. Each tile is center-cropped to 640 × 640 px.', 'कम से कम दो फ़ोटो चुनें। हर फ़ोटो बीच से 640 × 640 px में कटेगी।')}</p>
                <label>{text('Columns', 'कॉलम')}<input type="number" min="1" max="3" required {...field('columns')} /></label>
                <label>{text('Gap (px)', 'अंतर (px)')}<input type="number" min="0" max="100" required {...field('gap')} /></label>
              </>}
              {meme && <>
                <label>{text('Top caption', 'ऊपर का टेक्स्ट')}<input maxLength={100} {...field('top')} /></label>
                <label>{text('Bottom caption', 'नीचे का टेक्स्ट')}<input maxLength={100} {...field('bottom')} /></label>
              </>}
              {(meme || collage) && <label>{meme ? text('Text color', 'टेक्स्ट का रंग') : text('Background', 'पृष्ठभूमि')}<input type="color" {...field('color')} className="ff-input mt-2 h-11" /></label>}
              {!vector && <label>{text('Output format', 'आउटपुट फ़ॉर्मेट')}<select {...field('mime')}>
                <option value="image/png">PNG</option><option value="image/jpeg">JPG</option><option value="image/webp">WebP</option>
              </select></label>}
              <div className="flex flex-wrap gap-3 sm:col-span-2">
                <button className="ff-btn-primary" disabled={collage && files.length < 2}>{text('Create preview', 'प्रीव्यू बनाएँ')}</button>
              </div>
            </fieldset>
          </form>}
        <button className="ff-btn-secondary" type="button" onClick={() => select([])}>{busy ? text('Cancel', 'रद्द करें') : text('Clear files', 'फ़ाइलें हटाएँ')}</button>
      </div>}
      {busy && <p role="status">{text('Processing on your device…', 'आपके डिवाइस पर प्रोसेस हो रहा है…')}</p>}
      {error && <p role="alert" className="break-words text-red-700 dark:text-ff-error">{error}</p>}
      {results.length > 0 && <section className="ff-card space-y-4 p-5">
        <h2 className="font-semibold" role="status">{text('Preview', 'प्रीव्यू')} · {results.length}</h2>
        {results.length > 1 && <label className="block text-sm font-medium">
          {text('Preview file', 'प्रीव्यू फ़ाइल')}
          <select className="ff-input mt-2" value={preview} onChange={event => setPreview(Number(event.target.value))}>
            {results.map((item, index) => <option value={index} key={item.name}>{item.name}</option>)}
          </select>
        </label>}
        <Preview result={results[preview]} />
        {results.length > 1 && <button className="ff-btn-primary" disabled={busy} onClick={zip}>{text('Download all as ZIP', 'सभी ZIP में डाउनलोड करें')}</button>}
        {results.map(item => <div key={item.name} className="flex flex-wrap items-center justify-between gap-3">
          <span className="break-all text-sm">{item.name} · {item.width} × {item.height} · {formatBytes(item.blob.size)}</span>
          <button className="ff-btn-secondary" onClick={() => downloadBlob(item.blob, item.name)}><Download size={16} />{text('Download', 'डाउनलोड')}</button>
        </div>)}
      </section>}
    </div>
  </ToolPageLayout>;
}
