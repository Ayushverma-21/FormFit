import { useRef } from 'react';
import { useTranslation } from 'react-i18next';

export default function FreeCrop({ source, area, onChange }) {
  const start = useRef(null);
  const { i18n } = useTranslation();
  const hi = i18n.resolvedLanguage === 'hi';
  const {width, height} = source;
  function point(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    const pixel = (offset, size, total) => Math.max(0,Math.min(total,Math.round(offset / size * total)));
    return {x:pixel(e.clientX-rect.left,rect.width,width), y:pixel(e.clientY-rect.top,rect.height,height)};
  }
  function drag(e) {
    if (!start.current) return;
    const a = start.current, b = point(e);
    if (a.x === b.x || a.y === b.y) return;
    onChange({ x:Math.min(a.x,b.x), y:Math.min(a.y,b.y), width:Math.abs(a.x-b.x), height:Math.abs(a.y-b.y) });
  }
  return <div className="p-4">
    <p className="mb-2 text-sm">{hi ? 'फ़ोटो पर खींचें या पिक्सेल चुनें।' : 'Drag on the photo or set the crop in pixels.'}</p>
    <div className="relative mx-auto w-fit touch-none select-none overflow-hidden cursor-crosshair"
      onPointerDown={e => {
        if (!e.isPrimary || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        start.current = point(e);
      }} onPointerMove={drag} onLostPointerCapture={() => { start.current = null; }}>
      <img src={source.url} alt="" draggable="false" className="block max-h-80" />
      <span className="ff-crop-guide pointer-events-none absolute border-2" style={{
        left:area.x/width*100+'%',top:area.y/height*100+'%',width:area.width/width*100+'%',
        height:area.height/height*100+'%',boxShadow:'0 0 0 100vmax var(--ff-crop-scrim)',
      }} />
    </div>
    <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
      {Object.entries({x:width-1,y:height-1,width:width-area.x,height:height-area.y}).map(([key,max]) =>
        <label key={key} className="text-sm">{key} (px)
          <input type="number" className="ff-input" value={area[key]} min={key.length === 1 ? 0 : 1} max={max}
            onChange={e => {
              const next = {...area,[key]:Math.max(Number(e.target.min),Math.min(max,Math.round(Number(e.target.value))))};
              next.width = Math.min(next.width,width-next.x);
              next.height = Math.min(next.height,height-next.y);
              onChange(next);
            }} />
        </label>)}
    </div>
  </div>;
}
