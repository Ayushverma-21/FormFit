import { loadImageFromFile, canvasToBlob } from './imageUtils.js';
import { separate, requireSeparation, checkMatte } from './backgroundMask.js';

export async function readPhoto(file) {
  const source=await loadImageFromFile(file);
  if (!['image/jpeg','image/png','image/webp'].includes(source.mimeType)) {
    URL.revokeObjectURL(source.url);
    throw new Error('Choose a JPEG, PNG or WebP photo.');
  }
  return source;
}

export function drawSource(canvas, source) {
  const {width,height,img}=source;
  const small = typeof navigator !== 'undefined' && navigator.deviceMemory <= 4;
  const limit = small || typeof Worker === 'undefined' ? 4 : 13;
  if (width*height>limit*1e6) throw new Error('Resize to '+limit+' megapixels or less for this device.');
  canvas.width=width;
  canvas.height=height;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  if(!ctx) throw new Error('Canvas unavailable. Try a smaller image.');
  ctx.drawImage(img,0,0);
  return ctx;
}

function runWorker(image,signal,progress,portrait) {
  return new Promise((resolve,reject)=>{
    const worker=new Worker(new URL('./background.worker.js',import.meta.url),{type:'module'});
    const stop=()=>finish(reject,new DOMException('Cancelled','AbortError'));
    const timer=setTimeout(()=>finish(reject,new Error('Processing timed out. Try a smaller image.')),90000);
    function finish(callback,value) {
      clearTimeout(timer);
      signal?.removeEventListener('abort',stop);
      worker.terminate();
      callback(value);
    }
    signal?.addEventListener('abort',stop,{once:true});
    worker.onerror=()=>finish(reject,new Error('Background worker unavailable. Reload or use the brush.'));
    worker.onmessage=({data})=>{
      if(data.stage) progress(data.stage);
      else if(data.error) finish(reject,new Error(data.error));
      else finish(resolve,data);
    };
    const {width,height,data:pixels}=image;
    try {
      worker.postMessage({pixels,width,height,portrait:portrait && import.meta.env?.PORTRAIT_MODEL},[pixels.buffer]);
    } catch(error) { finish(reject,error); }
  });
}

export async function cutout(canvas,source,signal,progress=()=>{}) {
  signal?.throwIfAborted();
  const ctx=drawSource(canvas,source);
  const {width,height}=canvas;
  const image=ctx.getImageData(0,0,width,height);
  if(source.portrait && (!import.meta.env?.PORTRAIT_MODEL || typeof Worker==='undefined'||typeof WebAssembly==='undefined'))throw Error('Portrait inference unavailable. Use the manual brush.')
  if(typeof Worker !== 'undefined') {
    const {pixels,method}=await runWorker(image,signal,progress,source.portrait);
    signal?.throwIfAborted();
    ctx.putImageData(new ImageData(pixels,width,height),0,0);
    return method;
  }
  const method=requireSeparation(separate(image.data,width,height));
  ctx.putImageData(image,0,0);
  return method;
}

export async function exportPhoto(mask,background,mime,check=false) {
  const {width,height}=mask;
  if(check) checkMatte(mask.getContext('2d').getImageData(0,0,width,height).data);
  if(!background?.img && background!==null && !/^#[0-9a-f]{6}$/i.test(background)) throw new Error('Choose a valid background colour.');
  const format=background===null?'image/png':mime;
  if(!['image/png','image/jpeg'].includes(format)) throw new Error('Choose PNG or JPEG.');
  const canvas=document.createElement('canvas');
  try {
    canvas.width=width;
    canvas.height=height;
    const ctx=canvas.getContext('2d');
    if(background?.img) ctx.drawImage(background.img,0,0,width,height);
    else if(background) {
      ctx.fillStyle=background;
      ctx.fillRect(0,0,width,height);
    }
    ctx.drawImage(mask,0,0);
    const blob=await canvasToBlob(canvas,format,.97);
    return {blob,width,height,name:'formfit-background.'+(format==='image/jpeg'?'jpg':'png')};
  } finally { canvas.width=canvas.height=1; }
}

// Strokes edit the transparent foreground. Restore copies the original
// image through the stroke so it can recover an accidentally removed edge.
export function brushStroke(canvas,source,mode,radius,from,to) {
  const ctx=canvas.getContext('2d');
  const distance=Math.hypot(to.x-from.x,to.y-from.y);
  const steps=Math.max(1,Math.ceil(distance/Math.max(1,radius*.4)));
  ctx.save();
  try {
    ctx.beginPath();
    for(let i=0;i<=steps;i++) {
      const x=from.x+(to.x-from.x)*i/steps, y=from.y+(to.y-from.y)*i/steps;
      ctx.moveTo(x+radius,y);
      ctx.arc(x,y,radius,0,2*Math.PI);
    }
    ctx.clip();
    ctx.clearRect(0,0,canvas.width,canvas.height);
    if(mode==='restore') ctx.drawImage(source.img,0,0);
  } finally { ctx.restore(); }
}
