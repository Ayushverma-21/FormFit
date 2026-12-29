import { useEffect, useRef, useState } from 'react';
import { RotateCcw, RotateCw, Check, Camera } from 'lucide-react';
import { useUrl } from '../Studio';
import { full, rectify } from './render';
import { decode } from './page';
export default function Editor({ draft, change, confirm, cancel, retake, s, hi, disabled, exportImage }) {
  const url = useUrl(draft.source);
  const [src, source] = useState(),
    [error, fail] = useState(''),
    [valid, mark] = useState(null);
  const preview = useRef();
  useEffect(() => {
    let alive = true,
      buffer;
    decode(draft.source, 760).then(
      (c) => {
        if (alive) {
          buffer = c;
          source(c);
        } else c.width = 1;
      },
      () => {
        if (alive) fail(s('Unable to read page. Retake it.', 'पेज नहीं पढ़ा जा सका। दोबारा लें।'));
      },
    );
    return () => {
      alive = false;
      if (buffer) buffer.width = 1;
    };
  }, [draft.source]);
  useEffect(() => {
    if (!src) return;
    const timer = setTimeout(() => {
      try {
        const out = rectify({ ...draft, canvas: src }, hi);
        const c = preview.current;
        c.width = out.width;
        c.height = out.height;
        c.getContext('2d').drawImage(out, 0, 0);
        out.width = 1;
        fail('');
        mark(draft);
      } catch (e) {
        mark(null);
        fail(e.message);
      }
    }, 75);
    return () => clearTimeout(timer);
  }, [draft, src, hi]);
  function point(i, x, y) {
    const points = draft.points.slice();
    points[i] = [x, y].map((v) => Math.max(0, Math.min(1, v)));
    change({ points });
  }
  return (
    <fieldset disabled={disabled} className="min-w-0 space-y-4">
      <h2 className="text-lg font-bold">{s('Crop and enhance', 'काटें और सुधारें')}</h2>
      <p className="text-sm text-ff-muted">
        {s(
          'Drag each corner to the paper edge. Use arrow keys for fine adjustments.',
          'हर कोने को कागज़ के किनारे पर खींचें। छोटे बदलाव के लिए तीर वाली कुंजियाँ दबाएँ।',
        )}
      </p>
      <div className="scan-crop">
        <img src={url || undefined} alt={s('Captured page', 'मूल पेज')} draggable={false} />
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <polygon
            points={draft.points.map(([x, y]) => [x * 100, y * 100].join(',')).join(' ')}
            fill="#14b8a61a"
            stroke="#14b8a6"
            vectorEffect="non-scaling-stroke"
            strokeWidth="2"
          />
        </svg>
        {draft.points.map(([x, y], i) => (
          <button
            key={i}
            aria-label={s('Corner ', 'कोना ') + (i + 1)}
            style={{ left: x * 100 + '%', top: y * 100 + '%' }}
            onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
            onPointerMove={(e) => {
              const b = e.currentTarget;
              if (!b.hasPointerCapture(e.pointerId)) return;
              const r = b.parentElement.getBoundingClientRect();
              point(i, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
            }}
            onKeyDown={(e) => {
              if (e.key.startsWith('Arrow')) {
                e.preventDefault();
                point(
                  i,
                  x + ((e.key === 'ArrowRight') - (e.key === 'ArrowLeft')) * 0.005,
                  y + ((e.key === 'ArrowDown') - (e.key === 'ArrowUp')) * 0.005,
                );
              }
            }}
          >
            <span>{i + 1}</span>
          </button>
        ))}
      </div>
      <div className="scan-rows">
        <button className="ff-btn-secondary" onClick={() => change({ points: full })}>
          {s('Full page', 'पूरा पेज')}
        </button>
        <button
          className="ff-btn-secondary"
          aria-label={s('Rotate left', 'बाएँ घुमाएँ')}
          onClick={() => change({ turn: (draft.turn + 3) % 4 })}
        >
          <RotateCcw size={18} />
        </button>
        <button
          className="ff-btn-secondary"
          aria-label={s('Rotate right', 'दाएँ घुमाएँ')}
          onClick={() => change({ turn: (draft.turn + 1) % 4 })}
        >
          <RotateCw size={18} />
        </button>
        <button className="ff-btn-secondary" onClick={() => change(draft.initial)}>
          {s('Reset changes', 'बदलाव हटाएँ')}
        </button>
      </div>
      <div className="scan-grid">
        <label>
          {s('Mode', 'मोड')}
          <select className="ff-input" value={draft.mode} onChange={(e) => change({ mode: e.target.value })}>
            {Object.entries({
              Color: s('Original colour', 'मूल रंग'),
              Grayscale: s('Grayscale', 'ग्रे स्केल'),
              'B&W': s('Black and white', 'श्वेत-श्याम'),
              Enhance: s('Enhance document', 'दस्तावेज़ सुधारें'),
            }).map(([value, label]) => (
              <option value={value} key={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        {['light', 'contrast'].map((key) => (
          <label key={key}>
            {key === 'light' ? s('Brightness', 'चमक') : s('Contrast', 'कंट्रास्ट')} · {draft[key]}
            <input
              type="range"
              min={key === 'light' ? -100 : 10}
              max={key === 'light' ? 100 : 250}
              value={draft[key]}
              onChange={(e) => change({ [key]: +e.target.value })}
            />
          </label>
        ))}
      </div>
      <h3 className="font-bold">{s('Processed preview', 'सुधारा हुआ पेज')}</h3>
      {error && (
        <p role="alert" className="text-ff-error">
          {error}
        </p>
      )}
      <canvas
        className="scan-preview"
        ref={preview}
        aria-label={s('Processed page', 'सुधारा पेज')}
        style={{ display: valid ? 'block' : 'none' }}
      />
      <div className="scan-rows">
        <button className="ff-btn-primary" disabled={valid !== draft} onClick={confirm}>
          <Check size={18} />
          {s('Confirm page', 'पेज की पुष्टि करें')}
        </button>
        <button className="ff-btn-secondary" onClick={retake}>
          <Camera size={18} />
          {s('Retake', 'दोबारा लें')}
        </button>
        <button className="ff-btn-secondary" onClick={cancel}>
          {s('Cancel', 'रद्द करें')}
        </button>
      </div>
      <div className="scan-rows">
        {['png', 'jpeg'].map((type) => (
          <button
            key={type}
            disabled={valid !== draft}
            className="ff-btn-secondary"
            onClick={() => exportImage(type)}
          >
            {s('Page', 'पेज')} {type.toUpperCase()}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
