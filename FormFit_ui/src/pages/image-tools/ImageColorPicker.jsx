import { useEffect, useRef, useState } from 'react';
import { loadImageFromFile } from '../../utils/imageUtils';
import { contrastRatio, sampleColor } from '../../utils/imageStudio';

export default function ImageColorPicker({ file, text }) {
  const ref = useRef(null);
  const [point, setPoint] = useState(null);
  const [background, setBackground] = useState('#ffffff');
  const [notice, setNotice] = useState('');

  function pick(x, y) {
    const canvas = ref.current;
    x = Math.min(canvas.width - 1, Math.max(0, x));
    y = Math.min(canvas.height - 1, Math.max(0, y));
    setNotice('');
    setPoint({ x, y, ...sampleColor(canvas, x, y) });
  }

  useEffect(() => {
    let active = true;
    const canvas = ref.current;
    setPoint(null);
    setNotice('');
    loadImageFromFile(file).then(({ img, width, height, url }) => {
      URL.revokeObjectURL(url);
      if (!active) return;
      canvas.width = width;
      canvas.height = height;
      canvas.getContext('2d').drawImage(img, 0, 0);
      pick(Math.floor(width / 2), Math.floor(height / 2));
    }).catch(error => { if (active) setNotice(error.message); });
    return () => { active = false; canvas.width = canvas.height = 1; };
  }, [file]);

  async function copy(value) {
    try {
      await navigator.clipboard.writeText(value);
      setNotice(text('Copied', 'कॉपी हुआ'));
    } catch { setNotice(text('Select the value to copy it manually.', 'मान चुनकर कॉपी करें।')); }
  }

  const hint = text('Tap a pixel or focus the image and use arrow keys.', 'पिक्सेल चुनें या इमेज पर फ़ोकस करके तीर कुंजियाँ दबाएँ।');
  return <div className="space-y-4">
    <p>{hint}</p>
    <canvas ref={ref} tabIndex={point ? 0 : -1} aria-disabled={!point} aria-label={hint} className="mx-auto block h-auto max-h-[55vh] max-w-full cursor-crosshair"
      onClick={event => {
        if (!point) return;
        const { left, top, width, height } = ref.current.getBoundingClientRect();
        pick(Math.floor((event.clientX - left) * ref.current.width / width), Math.floor((event.clientY - top) * ref.current.height / height));
      }}
      onKeyDown={event => {
        const delta = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
        if (delta && point) { event.preventDefault(); pick(point.x + delta[0], point.y + delta[1]); }
      }} />
    {point && <div className="flex flex-wrap items-center gap-4" aria-live="polite">
      <span className="h-12 w-12 rounded-xl border" style={{ backgroundColor: point.hex }} />
      {[point.hex, point.rgb].map(value => <div key={value}>
        <code className="select-text">{value}</code>
        <button type="button" className="ml-2 text-blue-700 dark:text-blue-300" onClick={() => copy(value)}>{text('Copy', 'कॉपी')}</button>
      </div>)}
      <span>({point.x}, {point.y}) · {text('Opacity', 'अपारदर्शिता')} {point.opacity}%</span>
      <label className="flex items-center gap-2">{text('Compare RGB against', 'RGB की तुलना करें')}
        <input type="color" value={background} onChange={e => setBackground(e.target.value)} />
      </label>
      <strong style={{ color: point.hex, backgroundColor: background }} className="rounded p-2">Aa</strong>
      <output>{contrastRatio(point.hex, background).toFixed(2)}:1</output>
    </div>}
    <p role={point ? 'status' : 'alert'}>{notice}</p>
  </div>;
}
