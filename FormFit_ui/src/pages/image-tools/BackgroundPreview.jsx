import { useRef, useState } from 'react';
import { brushStroke } from '../../utils/background';
import { formatBytes } from '../../utils/imageUtils';

export default function BackgroundPreview({source,output,mask,editable,busy,colour,say,invalidate,edited}) {
  const [mode,setMode]=useState('');
  const [size,setSize]=useState(4);
  const stroke=useRef(null);
  const dimensions=source.width+' × '+source.height;
  const imageClass='mx-auto h-auto max-h-96 max-w-full rounded-lg';
  function paint(event) {
    if(!mode || busy || !editable || !stroke.current || event.pointerId!==stroke.current.id) return;
    const canvas=mask.current;
    const rect=canvas.getBoundingClientRect();
    const point={x:(event.clientX-rect.left)*canvas.width/rect.width,y:(event.clientY-rect.top)*canvas.height/rect.height};
    const radius=Math.max(1,size*Math.min(canvas.width,canvas.height)/200);
    brushStroke(canvas,source,mode,radius,stroke.current.last||point,point);
    stroke.current.last=point;
  }
  function end(event) {
    if(stroke.current?.id!==event.pointerId) return;
    stroke.current=null;
    edited();
  }
  return <div className="space-y-3">
    <div className="grid gap-4 sm:grid-cols-2">
      <figure className="min-w-0">
        <figcaption className="mb-2 text-sm">{say('Original','मूल')} · {dimensions} · {formatBytes(source.sizeBytes)}</figcaption>
        <img className={imageClass} src={source.url} alt={say('Original photo','मूल फ़ोटो')} />
      </figure>
      <figure className="min-w-0">
        <figcaption className="mb-2 text-sm">{say('After','बाद में')}{output && ' · '+dimensions+' · '+formatBytes(output.blob.size)}</figcaption>
        <div className="rounded-lg bg-slate-200 dark:bg-ff-hover">
          <canvas ref={mask} width="1" height="1" className={imageClass}
            style={{display:editable && (mode || !output)?'block':'none',backgroundColor:colour||'transparent',
              touchAction:mode?'none':'auto',cursor:mode?'crosshair':'auto'}}
            aria-label={say('Edit foreground','फ़ोटो सुधारें')}
            onPointerDown={event=>{
              if(!mode || busy || stroke.current || event.button!==0) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              stroke.current={id:event.pointerId};
              invalidate();
              paint(event);
            }}
            onPointerMove={paint} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}/>
          {output && !mode && <img className={imageClass} src={output.url} alt={say('Processed photo','बदली हुई फ़ोटो')} />}
        </div>
      </figure>
    </div>
    {editable && <fieldset disabled={busy} className="flex flex-wrap items-center gap-2 text-sm">
      <legend className="mb-2">{say('Refine the cutout on the right or below','दाईं ओर या नीचे फ़ोटो सुधारें')}</legend>
      {[['',say('Preview','प्रीव्यू')],['erase',say('Erase','मिटाएँ')],['restore',say('Restore','वापस लाएँ')]].map(([key,label])=>
        <button key={key} type="button" className="ff-btn-secondary aria-pressed:ring-2 aria-pressed:ring-indigo-400 dark:aria-pressed:ring-ff-accent"
          aria-pressed={mode===key} onClick={()=>setMode(key)}>{label}</button>)}
      {mode && <label>{say('Brush size','ब्रश आकार')} {size}%
        <input type="range" min="1" max="24" value={size} className="ml-2 w-24" onChange={e=>setSize(Number(e.target.value))}/>
      </label>}
    </fieldset>}
  </div>;
}
