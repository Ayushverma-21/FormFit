import { checkMatte } from './backgroundMask.js';

export function applyMatte(pixels,w,h,mask,mw,mh) {
  if (mask.length !== mw*mh || !mw || !mh) throw new Error('Unexpected portrait mask.');
  for (let y=0;y<h;y++) {
    const v=Math.max(0,(y+.5)*mh/h-.5), top=Math.floor(v), fy=v-top;
    const bottom=Math.min(mh-1,top+1);
    for (let x=0;x<w;x++) {
      const u=Math.max(0,(x+.5)*mw/w-.5), left=Math.floor(u), fx=u-left;
      const right=Math.min(mw-1,left+1);
      const a=(mask[top*mw+left]*(1-fx)+mask[top*mw+right]*fx)*(1-fy)
        +(mask[bottom*mw+left]*(1-fx)+mask[bottom*mw+right]*fx)*fy;
      if (!Number.isFinite(a)) throw new Error('Invalid portrait mask.');
      pixels[(y*w+x)*4+3] *= a<.025 ? 0 : a>.975 ? 1 : a;
    }
  }
  checkMatte(pixels);
}

// Loaded only in the worker when local deployment assets are present.
export async function portraitMatte(pixels,w,h,start,progress=()=>{}) {
  const root = new URL('/portrait-v1/',self.location.origin).href;
  const ort = await import(/* @vite-ignore */ root+'ort.wasm.min.mjs');
  ort.env.wasm.wasmPaths=root;
  ort.env.wasm.numThreads=1;
  const response=await fetch(root+'modnet.onnx',{cache:'force-cache'});
  if (!response.ok) throw new Error('Portrait model unavailable. Use the erase brush.');
  const reader=response.body?.getReader()
  let bytes
  if(reader){
    const parts=[]
    let size=0
    while(true){
      const {done,value}=await reader.read()
      if(done)break
      parts.push(value)
      size+=value.length
      progress((size/1048576).toFixed(1))
    }
    bytes=await new Blob(parts).arrayBuffer()
  }else bytes=await response.arrayBuffer()
  const session=await ort.InferenceSession.create(bytes,{executionProviders:['wasm']});
  try {
    start();
    const k=Math.min(512/Math.min(w,h),768/Math.max(w,h));
    const width=Math.max(32,Math.round(k*w/32)*32);
    const height=Math.max(32,Math.round(k*h/32)*32);
    const plane=width*height;
    const rgb=new Float32Array(plane*3);
    for(let y=0;y<height;y++) for(let x=0;x<width;x++) {
      const p=(Math.floor((y+.5)*h/height)*w+Math.floor((x+.5)*w/width))*4;
      for(let c=0;c<3;c++) rgb[c*plane+y*width+x]=pixels[p+c]/127.5-1;
    }
    const input=new ort.Tensor('float32',rgb,[1,3,height,width]);
    const outputs=await session.run({[session.inputNames[0]]:input});
    const matte=outputs[session.outputNames[0]];
    applyMatte(pixels,w,h,matte.data,matte.dims.at(-1),matte.dims.at(-2));
  } finally { await session.release(); }
}
