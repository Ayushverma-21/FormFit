import { useState, useEffect, useRef } from 'react';
import { Download, FileDown } from 'lucide-react';
import { useUrl } from '../Studio';
function Preview({ blob, name, count, s }) {
  const url = useUrl(blob),
    canvas = useRef();
  const [page, go] = useState(1),
    [error, fail] = useState(false),
    [documentPdf, setDoc] = useState(),
    [started, notify] = useState(false);
  useEffect(() => {
    let alive = true,
      doc;
    import('../../utils/pdfPreview')
      .then(async (api) => {
        doc = await api.loadPdfPreview(new File([blob], 'scan.pdf', { type: blob.type }));
        if (!alive) {
          await doc.destroy();
          return;
        }
        if (doc.numPages !== count) throw Error();
        setDoc({ doc, api });
      })
      .catch(() => {
        if (alive) fail(true);
      });
    return () => {
      alive = false;
      doc?.destroy();
    };
  }, [blob, count]);
  useEffect(() => {
    if (!documentPdf) return;
    const offscreen = document.createElement('canvas');
    let live = true;
    documentPdf.api
      .renderPdfThumbnail(documentPdf.doc, page, offscreen)
      .then(() => {
        if (live) {
          const c = canvas.current;
          c.width = offscreen.width;
          c.height = offscreen.height;
          c.getContext('2d').drawImage(offscreen, 0, 0);
        }
      })
      .catch(() => {
        if (live) fail(true);
      })
      .finally(() => {
        offscreen.width = 1;
      });
    return () => {
      live = false;
    };
  }, [documentPdf, page]);
  return (
    <section className="space-y-3" aria-label={s('PDF preview', 'PDF प्रीव्यू')}>
      <p className="break-all font-semibold">
        {name} · {count} {s('pages', 'पेज')} · {blob.size.toLocaleString()} {s('bytes', 'बाइट')}
      </p>
      {error ? (
        <p role="alert">
          {s(
            'Preview unavailable. Open the PDF to check it before sharing.',
            'प्रीव्यू उपलब्ध नहीं। साझा करने से पहले PDF खोलकर जाँचें।',
          )}
        </p>
      ) : (
        <>
          <canvas ref={canvas} className="scan-preview" aria-label={s('PDF page', 'PDF पेज')} />
          <div className="scan-rows justify-center">
            <button className="ff-btn-secondary" disabled={page <= 1} onClick={() => go(page - 1)}>
              {s('Previous', 'पिछला')}
            </button>
            <span>
              {page} / {count}
            </span>
            <button className="ff-btn-secondary" disabled={page >= count} onClick={() => go(page + 1)}>
              {s('Next', 'अगला')}
            </button>
          </div>
        </>
      )}
      {url && (
        <div className="scan-rows">
          <a className="ff-btn-primary" href={url} download={name} onClick={() => notify(true)}>
            <Download size={17} />
            {s('Download PDF', 'PDF डाउनलोड करें')}
          </a>
          <a className="ff-btn-secondary" href={url} target="_blank" rel="noopener noreferrer">
            {s('Open PDF', 'PDF खोलें')}
          </a>
        </div>
      )}
      {started && (
        <p role="status" className="text-sm">
          {s(
            'If the download does not start, open the PDF and choose Share → Save to Files.',
            'डाउनलोड शुरू न हो तो PDF खोलें और शेयर → फ़ाइल में सहेजें चुनें।',
          )}
        </p>
      )}
    </section>
  );
}
export default function Export({ s, settings, update, blob, generate, count, busy }) {
  const [filename, setName] = useState('FormFit-scan');
  const name =
    (filename
      .replace(/[\\/:*?"<>|\x00-\x1f]/g, '-')
      .replace(/\.pdf$/i, '')
      .trim() || 'FormFit-scan') + '.pdf';
  function select(key, title, values) {
    return (
      <label>
        {title}
        <select
          className="ff-input"
          value={settings[key]}
          onChange={(e) => update({ ...settings, [key]: e.target.value })}
        >
          {Object.entries(values).map(([value, text]) => (
            <option key={value} value={value}>
              {text}
            </option>
          ))}
        </select>
      </label>
    );
  }
  return (
    <section className="space-y-4 rounded-2xl border border-ff-divider p-4" id="scan-export">
      <h2 className="text-lg font-bold">{s('PDF settings', 'PDF सेटिंग')}</h2>
      <fieldset className="scan-grid min-w-0" disabled={busy}>
        {select('size', s('Paper', 'कागज़'), {
          A4: 'A4',
          Letter: 'Letter',
          original: s('Original size', 'मूल आकार'),
        })}
        {select('orientation', s('Orientation', 'दिशा'), {
          auto: s('Default', 'सामान्य'),
          portrait: s('Portrait', 'लंबवत'),
          landscape: s('Landscape', 'क्षैतिज'),
        })}
        {select('quality', s('Quality', 'गुणवत्ता'), {
          standard: s('Standard', 'सामान्य'),
          high: s('High', 'उच्च'),
        })}
        <label>
          {s('Margin', 'मार्जिन')} · {settings.margin} mm
          <input
            type="range"
            min="0"
            max="40"
            value={settings.margin}
            onChange={(e) => update({ ...settings, margin: +e.target.value })}
          />
        </label>
        <label>
          {s('Filename', 'फ़ाइल नाम')}
          <input
            className="ff-input"
            maxLength={80}
            value={filename}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
      </fieldset>
      <button disabled={busy} className="ff-btn-primary w-full" onClick={generate}>
        <FileDown size={18} />
        {s('Create PDF', 'PDF बनाएँ')}
      </button>
      {blob && <Preview blob={blob} name={name} count={count} s={s} />}
    </section>
  );
}
