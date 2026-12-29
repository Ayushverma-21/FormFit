import FileDropzone from '../components/common/FileDropzone';
import { useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { readPhoto, drawSource } from '../utils/background';
import { readImageExif } from '../utils/exifReader';
import { Result } from './Studio';

function QR({ hi }) {
  const [text, set] = useState(''),
    [out, save] = useState();
  const ref = useRef();
  return (
    <>
      <label>
        {hi ? 'लिंक या टेक्स्ट' : 'Link or text'}
        <textarea
          maxLength={400}
          className="ff-input"
          value={text}
          onChange={(e) => {
            set(e.target.value);
            save(null);
          }}
        />
      </label>
      {text && (
        <>
          <QRCodeCanvas ref={ref} className="max-w-full !h-auto" value={text} size={512} marginSize={4} />
          <button className="ff-btn-primary" onClick={() => ref.current.toBlob(save)}>
            Create PNG
          </button>
        </>
      )}
      <Result blob={out} name="qr.png" />
    </>
  );
}
export default function Utilities({ busy, slug, run, hi }) {
  const [out, set] = useState(),
    [ratio, change] = useState('1'),
    [style, pick] = useState('Blur');
  const duplicates = slug === 'duplicate-images',
    expand = slug === 'image-expand';
  if (slug === 'qr-generator') return <QR hi={hi} />;
  async function process(files, signal, progress) {
    set(null);
    if (!files.length || files.length > 40 || files.reduce((n, f) => n + f.size, 0) > 80000000)
      throw Error('Select up to 40 images totaling at most 80 MB.');
    const groups = new Map();
    for (const file of files) {
      signal.throwIfAborted();
      progress('Checking ' + file.name);
      const source = await readPhoto(file);
      try {
        const bytes = await file.arrayBuffer();
        signal.throwIfAborted();
        if (duplicates) {
          const key = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))).join('.');
          if (!groups.has(key)) groups.set(key, []);
          groups.get(key).push(file.name);
          continue;
        }
        const c = document.createElement('canvas'),
          { width: w, height: h } = source;
        let rows = [];
        if (expand) {
          const width = Math.ceil(Math.max(w, h * Number(ratio))),
            height = Math.ceil(Math.max(h, w / Number(ratio)));
          if (width * height > 8000000 || Math.max(width, height) > 8192)
            throw Error('Reduce the photo dimensions before expanding.');
          c.width = width;
          c.height = height;
          const ctx = c.getContext('2d');
          if (style === 'Blur') {
            ctx.filter = 'blur(22px)';
            ctx.drawImage(source.img, -48, -48, width + 96, height + 96);
            ctx.filter = 'none';
          } else {
            ctx.fillStyle = '#fff';
            ctx.fillRect(0, 0, width, height);
          }
          ctx.drawImage(source.img, Math.floor((width - w) / 2), Math.floor((height - h) / 2));
        } else {
          rows = readImageExif(bytes);
          drawSource(c, source);
        }
        const blob = await new Promise((r) => c.toBlob(r));
        if (!blob) throw Error('PNG export failed.');
        signal.throwIfAborted();
        set({ rows, blob, summary: c.width + ' × ' + c.height });
      } finally {
        URL.revokeObjectURL(source.url);
      }
    }
    if (duplicates) {
      const matches = [...groups.values()].filter((g) => g.length > 1);
      const summary = matches.length
        ? matches.map((g) => g.join(' = ')).join('\n')
        : 'No byte-identical copies found.';
      signal.throwIfAborted();
      set({ summary, blob: new Blob([summary], { type: 'text/plain' }) });
    }
  }
  return (
    <>
      {expand && (
        <div className="flex flex-wrap gap-3">
          <label>
            Aspect ratio
            <select
              value={ratio}
              onChange={(e) => {
                change(e.target.value);
                set(null);
              }}
            >
              {[
                [1, 'Square'],
                [16 / 9, '16:9'],
                [9 / 16, '9:16'],
                [0.8, '4:5'],
              ].map(([n, label]) => (
                <option value={n} key={n}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Margins
            <select
              value={style}
              onChange={(e) => {
                pick(e.target.value);
                set(null);
              }}
            >
              <option>Blur</option>
              <option>White</option>
            </select>
          </label>
        </div>
      )}
      <FileDropzone
        multiple={duplicates}
        disabled={busy}
        accept="image/jpeg,image/png,image/webp"
        title={
          duplicates
            ? hi
              ? 'फ़ोटो चुनें'
              : 'Choose or drop photos'
            : hi
              ? 'फ़ोटो चुनें या छोड़ें'
              : 'Choose or drop a photo'
        }
        hint="JPEG, PNG, WebP"
        onFilesSelected={(files) => run((...args) => process(duplicates ? files : [files], ...args))}
      />
      {out && (
        <>
          <p className="whitespace-pre-wrap break-all">{out.summary}</p>
          {slug === 'strip-exif' && (
            <details>
              <summary>{out.rows.length} EXIF tags in original · may contain location</summary>
              <pre className="max-h-72 overflow-auto">{JSON.stringify(out.rows, null, 2)}</pre>
            </details>
          )}
          <Result blob={out.blob} name={duplicates ? 'duplicates.txt' : slug + '.png'} />
        </>
      )}
    </>
  );
}
