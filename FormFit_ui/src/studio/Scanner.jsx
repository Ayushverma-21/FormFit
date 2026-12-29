import { useEffect, useState, useRef } from 'react';
import { ChevronUp, ChevronDown, Pencil, Trash2, ScanLine } from 'lucide-react';
import FileDropzone from '../components/common/FileDropzone';
import { useUrl, Result } from './Studio';
import Camera from './scanner/Camera';
import Editor from './scanner/Editor';
import Export from './scanner/Export';
import { original, fromFile, thumbnail, render, encode, maxBytes, maxPages, makePdf } from './scanner/page';
import './scanner/scanner.css';

function PageRow({ s, page, index, total, move, edit, remove }) {
  const thumb = useUrl(page.thumb);
  const number = index + 1;
  return (
    <li className="scan-rows rounded-xl border border-ff-divider p-2">
      <button className="flex flex-1 items-center gap-3 text-sm font-semibold" onClick={edit}>
        {thumb && (
          <img alt="" src={thumb} className="h-16 w-12 rounded border border-ff-divider object-contain" />
        )}
        {s('Page ', 'पेज ') + number}
      </button>
      <div className="flex">
        {[
          [ChevronUp, s('Earlier', 'पहले'), () => move(-1), !index],
          [ChevronDown, s('Later', 'बाद में'), () => move(1), number === total],
          [Pencil, s('Edit', 'संपादित करें'), edit],
          [Trash2, s('Delete', 'हटाएँ'), remove],
        ].map(([Icon, name, action, disabled]) => (
          <button
            key={name}
            aria-label={name + ' ' + number}
            disabled={disabled}
            onClick={action}
            className="rounded-lg p-3 text-ff-link hover:bg-ff-accent-bg disabled:opacity-30"
          >
            <Icon size={18} />
          </button>
        ))}
      </div>
    </li>
  );
}
export default function Scanner({ hi, title }) {
  const s = (a, b) => (hi ? b : a);
  const [pages, setPages] = useState([]),
    [draft, setDraft] = useState(),
    [pending, queue] = useState([]),
    [retaking, retake] = useState(false);
  const [pdf, save] = useState(),
    [image, setImage] = useState(),
    [error, fail] = useState(''),
    [status, report] = useState('');
  const [settings, configure] = useState({ size: 'A4', orientation: 'auto', quality: 'high', margin: 8 });
  const active = useRef(),
    root = useRef();
  const busy = !!status;
  useEffect(() => () => active.current?.abort(), []);
  function scroll() {
    requestAnimationFrame(() => root.current?.scrollIntoView({ block: 'start' }));
  }
  function cancel() {
    active.current?.abort();
    active.current = null;
    report('');
  }
  function update(list) {
    setPages(list);
    save(null);
  }
  function run(fn) {
    if (active.current) return;
    const control = new AbortController(),
      { signal } = control;
    active.current = control;
    fail('');
    report(s('Processing…', 'प्रोसेस हो रहा है…'));
    Promise.resolve()
      .then(() => fn(signal))
      .catch((e) => {
        if (!signal.aborted)
          fail(
            e.message === 'limit'
              ? s(
                  'Scan up to 10 pages or 36 MiB. Save this batch before starting another.',
                  'अधिकतम 10 पेज या 36 MiB। पहले यह PDF सहेजें।',
                )
              : e.message === 'pdf'
                ? s(
                    'PDF creation failed. Try Standard quality or fewer pages.',
                    'PDF नहीं बनी। सामान्य गुणवत्ता या कम पेज आज़माएँ।',
                  )
                : s(
                    'Cannot process this page. Choose a smaller JPG, PNG or WebP, or close other tabs and retry.',
                    'पेज नहीं पढ़ा जा सका। छोटी JPG, PNG या WebP चुनें या दूसरे टैब बंद करें।',
                  ),
          );
      })
      .finally(() => {
        if (active.current === control) {
          active.current = null;
          report('');
        }
      });
  }
  function budget(items) {
    if (items.length > maxPages || items.reduce((a, p) => a + p.source.size, 0) > maxBytes)
      throw Error('limit');
  }
  function edit(page, index) {
    setDraft({ ...page, index });
    retake(false);
    setImage(null);
    save(null);
    fail('');
    scroll();
  }
  function importPages(files) {
    run(async (signal) => {
      if (!files.length) return;
      if (files.length + pages.length > maxPages || files.reduce((n, file) => n + file.size, 0) > maxBytes)
        throw Error('limit');
      const items = [];
      for (const file of files) {
        signal.throwIfAborted();
        const page = await fromFile(file);
        items.push(page);
        budget([...pages, ...items]);
      }
      signal.throwIfAborted();
      edit(items[0], pages.length);
      queue(items.slice(1));
    });
  }
  function shot(canvas, points) {
    run(async (signal) => {
      const page = await original(canvas, points);
      signal.throwIfAborted();
      budget([...pages.filter((_, i) => i !== draft?.index), ...pending, page]);
      edit(page, draft?.index ?? pages.length);
    });
  }
  function confirm() {
    run(async (signal) => {
      const thumb = await thumbnail(draft, hi);
      signal.throwIfAborted();
      const list = pages.slice();
      list[draft.index] = { ...draft, thumb };
      budget(list);
      update(list);
      setImage(null);
      if (pending.length) {
        edit(pending[0], list.length);
        queue(pending.slice(1));
      } else {
        setDraft(null);
        scroll();
      }
    });
  }
  function exportImage(type) {
    run(async (signal) => {
      const canvas = await render(draft, 2048, hi);
      try {
        const blob = await encode(canvas, 'image/' + type);
        signal.throwIfAborted();
        setImage(blob);
      } finally {
        canvas.width = 1;
      }
    });
  }
  function generate() {
    if (!pages.length) return;
    setDraft(null);
    retake(false);
    queue([]);
    save(null);
    run(async (signal) => {
      try {
        const blob = await makePdf(
          pages,
          settings,
          signal,
          (n) => {
            if (!signal.aborted) report(s('Creating PDF ', 'PDF बन रही है ') + n + ' / ' + pages.length);
          },
          hi,
        );
        signal.throwIfAborted();
        save(blob);
        requestAnimationFrame(() =>
          document.getElementById('scan-export')?.scrollIntoView({ block: 'start' }),
        );
      } catch {
        throw Error('pdf');
      }
    });
  }
  return (
    <section className="scanner-work ff-card mt-4 min-w-0 scroll-mt-20 space-y-5 p-4 sm:p-6" ref={root}>
      <header className="scan-rows justify-between">
        <h1 className="flex items-center gap-2 text-xl font-bold sm:text-2xl">
          <ScanLine className="text-ff-link" />
          {title}
        </h1>
        <span className="rounded-full bg-ff-accent-bg px-3 py-1 text-sm font-semibold text-ff-link">
          {pages.length} / {maxPages} {s('pages', 'पेज')}
        </span>
      </header>
      {(!draft || retaking) && (
        <>
          {!pages.length && !draft && (
            <p className="text-sm leading-6 text-ff-muted">
              {s(
                'Place the sheet on a contrasting surface. Leave all four edges visible. Your camera opens only when you start.',
                'कागज़ अलग रंग की सतह पर रखें और चारों किनारे दिखाएँ। कैमरा आपकी अनुमति से खुलेगा।',
              )}
            </p>
          )}
          {(retaking || pages.length < maxPages) && (
            <Camera
              disabled={busy}
              s={s}
              title={title}
              pages={pages}
              onShot={shot}
              onFinish={retaking ? null : generate}
              label={pages.length && !retaking ? s('Add another page', 'दूसरा पेज जोड़ें') : null}
            />
          )}
          {retaking ? (
            <button className="ff-btn-secondary" onClick={() => retake(false)}>
              {s('Back to editing', 'संपादन पर लौटें')}
            </button>
          ) : (
            pages.length < maxPages && (
              <FileDropzone
                disabled={busy}
                multiple
                accept="image/jpeg,image/png,image/webp"
                onFilesSelected={importPages}
                title={s('Choose photos', 'फ़ोटो चुनें')}
                hint="JPG, PNG, WebP · 36 MiB"
              />
            )
          )}
        </>
      )}
      {draft && !retaking && (
        <>
          <Editor
            key={draft.index}
            draft={draft}
            hi={hi}
            s={s}
            change={(props) => {
              setImage(null);
              setDraft({ ...draft, ...props });
            }}
            confirm={confirm}
            retake={() => {
              retake(true);
              scroll();
            }}
            cancel={() => {
              setDraft(null);
              queue([]);
              setImage(null);
              fail('');
            }}
            disabled={busy}
            exportImage={exportImage}
          />
          <Result blob={image} name={'page-' + (draft.index + 1) + '.' + image?.type.split('/')[1]} />
        </>
      )}
      {!draft && !!pages.length && (
        <>
          <fieldset disabled={busy} className="min-w-0">
            <ol className="space-y-2">
              {pages.map((page, i) => (
                <PageRow
                  key={i}
                  s={s}
                  page={page}
                  index={i}
                  total={pages.length}
                  edit={() => edit(page, i)}
                  remove={() => update(pages.filter((_, j) => i !== j))}
                  move={(d) => {
                    const list = pages.slice();
                    list.splice(i, 1);
                    list.splice(i + d, 0, page);
                    update(list);
                  }}
                />
              ))}
            </ol>
          </fieldset>
          <Export
            s={s}
            count={pages.length}
            busy={busy}
            settings={settings}
            update={(next) => {
              configure(next);
              save(null);
            }}
            blob={pdf}
            generate={generate}
          />
          <button
            className="ff-btn-secondary"
            disabled={busy}
            onClick={() => {
              if (window.confirm(s('Discard all scanned pages?', 'सभी स्कैन पेज हटाएँ?'))) update([]);
            }}
          >
            {s('Clear pages', 'सभी पेज हटाएँ')}
          </button>
        </>
      )}
      {busy && (
        <div role="status" className="scan-rows">
          {status}
          <button className="ff-btn-secondary" onClick={cancel}>
            {s('Cancel', 'रद्द करें')}
          </button>
        </div>
      )}
      {error && (
        <p role="alert" className="text-ff-error">
          {error}
        </p>
      )}
    </section>
  );
}
