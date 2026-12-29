import { lazy, useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import ToolPageLayout from '../components/tools/ToolPageLayout';
const pages = {
  utility: lazy(() => import('./Utilities')),
  video: lazy(() => import('./Video')),
  pixels: lazy(() => import('./Pixels')),
  text: lazy(() => import('./Documents')),
  sign: lazy(() => import('./Documents')),
};
export function useUrl(blob) {
  const [url, set] = useState('');
  useEffect(() => {
    const src = blob ? URL.createObjectURL(blob) : '';
    set(src);
    return () => URL.revokeObjectURL(src);
  }, [blob]);
  return url;
}
export function Result({ blob, name }) {
  const { i18n } = useTranslation();
  const url = useUrl(blob);
  if (!url || !blob) return null;
  return (
    <section className="space-y-3 border-t border-ff-divider pt-4">
      {blob.type.startsWith('image') ? (
        <img src={url} alt="Output" className="max-h-96" />
      ) : blob.type.startsWith('video') ? (
        <video controls src={url} />
      ) : blob.type.startsWith('audio') ? (
        <audio controls src={url} />
      ) : blob.type === 'application/pdf' ? (
        <iframe title="PDF preview" className="h-96 w-full" src={url} />
      ) : null}
      <p>
        {name} · {blob.size.toLocaleString()} bytes
      </p>
      <a className="ff-btn-primary" href={url} download={name}>
        {i18n.resolvedLanguage === 'hi' ? 'डाउनलोड' : 'Download'}
      </a>
    </section>
  );
}
export default function Studio({ tool }) {
  const { t, i18n } = useTranslation('foundation');
  const hi = i18n.resolvedLanguage === 'hi';
  const [task, set] = useState(null),
    [error, fail] = useState(''),
    [revision, reset] = useState(0);
  const active = useRef();
  useEffect(() => () => active.current?.abort(), []);
  async function run(fn) {
    active.current?.abort();
    const controller = new AbortController(),
      { signal } = controller;
    active.current = controller;
    const progress = (value) => {
      if (!signal.aborted) set(value);
    };
    fail('');
    progress('Processing…');
    try {
      await fn(signal, progress);
    } catch (e) {
      if (!signal.aborted) fail(e.message || 'Cannot process this file. Try a smaller supported file.');
    } finally {
      progress(null);
    }
  }
  const Page = pages[tool.engine];
  return (
    <ToolPageLayout
      title={t(tool.slug + '.0')}
      description={t(tool.slug + '.1')}
      canonicalPath={tool.route}
      relatedSlugs={tool.related}
      instructions={
        tool.slug === 'qr-generator'
          ? hi
            ? ['टेक्स्ट या लिंक भरें।', 'स्कैन करके जाँचें।', 'PNG सहेजें।']
            : ['Enter text or a link.', 'Scan the preview to check it.', 'Save the PNG.']
          : []
      }
    >
      <div className="studio space-y-4">
        <fieldset className="min-w-0 space-y-4" disabled={!!task}>
          <Page key={revision} slug={tool.slug} busy={!!task} run={run} hi={i18n.resolvedLanguage === 'hi'} />
        </fieldset>
        {task && (
          <p role="status">
            <progress aria-label="Processing" /> {task}
          </p>
        )}
        {error && (
          <p role="alert" className="break-words text-ff-error">
            {error}
          </p>
        )}
        <button
          className="ff-btn-secondary"
          onClick={() => {
            active.current?.abort();
            set(null);
            fail('');
            reset((n) => n + 1);
          }}
        >
          {task ? (hi ? 'रद्द करें' : 'Cancel') : hi ? 'रीसेट' : 'Reset'}
        </button>
      </div>
    </ToolPageLayout>
  );
}
