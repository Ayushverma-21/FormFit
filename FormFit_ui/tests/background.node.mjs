import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdir,writeFile } from 'node:fs/promises';
import { Worker } from 'node:worker_threads';
import { createCanvas } from '@napi-rs/canvas';
import { fixture,check,decode } from './mediaAdapter.mjs';
import { readPhoto,cutout,exportPhoto,brushStroke } from '../src/utils/background.js';
import { applyMatte } from '../src/utils/portraitMatte.js';
import { createPhotoSheet } from '../src/utils/passportUtils.js';
import { convertImageFile } from '../src/utils/batchImageUtils.js';
import { compressToTargetRange,compressToExactKb } from '../src/utils/compressionUtils.js';
import { imagesToPdf,openPdf } from '../src/utils/pdfUtils.js';

const dir='test-results/tool-audit/';
await mkdir(dir,{recursive:true});
async function withPhoto(name,run) {
  const source=await readPhoto(fixture(name));
  const canvas=createCanvas(1,1);
  try { await run(canvas,source); }
  finally { URL.revokeObjectURL(source.url); canvas.width=canvas.height=1; }
}
function pixel(canvas,x,y) {
  return [...canvas.getContext('2d').getImageData(x,y,1,1).data];
}
for(const variant of ['plain','pair','low','large']) test('Separate '+variant,()=>withPhoto('subject-'+variant+'.png',async(c,s)=>{
  assert.equal(await cutout(c,s),'border');
  assert.equal(pixel(c,0,0)[3],0);
  for(const center of variant==='pair'?[82,238]:[160]) {
    const sample=(x,y)=>pixel(c,Math.floor((center+x)*s.width/320),Math.floor(y*s.height/400));
    assert.equal(sample(0,145)[3],255);
    assert.equal(sample(24,320)[3],255);
    if(variant!=='low') {
      assert.deepEqual(sample(-30,320),[255,255,255,255]);
      assert.deepEqual(sample(24,320),[23,23,51,255]);
      assert.deepEqual(sample(-20,294),[22,129,75,255]);
      assert.deepEqual(sample(-18,120),[33,27,37,255]);
      assert.equal(sample(-65,244)[3],255);
    }
  }
  const {blob}=await exportPhoto(c,'#FFFFFF','image/png');
  await check(blob,'image/png',s.width,s.height);
}));
test('One matte, six fills and both encoders',()=>withPhoto('subject.jpeg',async(c,s)=>{
  assert.equal(await cutout(c,s),'border');
  assert.equal(pixel(c,95,244)[3],255,'Preserve the opaque strand at a JPEG edge');
  for(const colour of ['#FFFFFF','#ADD8E6','#0000FF','#FF0000','#328ADF',null]) {
    const {blob}=await exportPhoto(c,colour,colour?'image/png':'image/jpeg');
    await check(blob,'image/png',320,400);
    const frame=createCanvas(320,400);
    frame.getContext('2d').drawImage(await decode(blob),0,0);
    assert.deepEqual(pixel(frame,1,1),colour?[...Buffer.from(colour.slice(1),'hex'),255]:[0,0,0,0]);
    assert.deepEqual(pixel(frame,160,143),pixel(c,160,143));
    await writeFile(dir+(colour?.slice(1)||'alpha')+'.png',new Uint8Array(await blob.arrayBuffer()));
  }
  const jpg=await exportPhoto(c,'#FFFFFF','image/jpeg');
  await check(jpg.blob,'image/jpeg',320,400);
  await writeFile(dir+'subject.jpg',new Uint8Array(await jpg.blob.arrayBuffer()));
}));
test('Preserve existing alpha',()=>withPhoto('blue.png',async(c,s)=>{
  assert.equal(await cutout(c,s),'alpha');
  assert.equal(pixel(c,0,0)[3],0);
  assert.equal(pixel(c,67,29)[3],255);
}));
test('Ambiguous scene, manual erase and restore',()=>withPhoto('subject-complex.png',async(c,s)=>{
  await assert.rejects(cutout(c,s),/No clear/);
  await assert.rejects(exportPhoto(c,'#FFFFFF','image/png',true),/No clear/);
  const a={x:4,y:5},b={x:24,y:5}, before=pixel(c,24,5);
  brushStroke(c,s,'erase',6,a,b);
  assert.equal(pixel(c,4,5)[3],0);
  brushStroke(c,s,'restore',4,b,b);
  assert.deepEqual(pixel(c,24,5),before);
  assert.equal(pixel(c,4,5)[3],0);
  await check((await exportPhoto(c,'#FFFFFF','image/png',true)).blob,'image/png',320,400);
}));
test('Reject invalid files and cancelled work',async()=>{
  for(const name of ['wrong.jpg','empty.png','broken.jpg','unsupported.txt']) await assert.rejects(readPhoto(fixture(name)));
  await withPhoto('subject.jpeg',(c,s)=>assert.rejects(cutout(c,s,AbortSignal.abort()),{name:'AbortError'}));
});
test('Matte interpolation rejects empty masks',()=>{
  const pixels=new Uint8ClampedArray(4*16).fill(255);
  applyMatte(pixels,4,4,[0,1,0,1],2,2);
  assert.deepEqual([pixels[3],pixels[7],pixels[11],pixels[15]],[0,64,191,255]);
  assert.throws(()=>applyMatte(pixels,4,4,[0],1,1));
});

test('Transfer the original pixel buffer through a worker',async()=>{
  const url=new URL('../src/utils/background.worker.js',import.meta.url);
  const code="import {parentPort} from 'node:worker_threads';globalThis.self={postMessage:(m,t)=>parentPort.postMessage(m,t)};await import('"+url.href+"');parentPort.on('message',data=>self.onmessage({data}));";
  const worker=new Worker(new URL('data:text/javascript,'+encodeURIComponent(code)));
  try {
    const ctx=createCanvas(320,400).getContext('2d');
    ctx.drawImage(await decode(fixture('subject.jpeg')),0,0);
    const pixels=new Uint8ClampedArray(ctx.getImageData(0,0,320,400).data);
    const result=new Promise((ok,fail)=>{worker.once('message',ok);worker.once('error',fail);});
    worker.postMessage({pixels,width:320,height:400},[pixels.buffer]);
    assert.equal(pixels.byteLength,0);
    const data=await result;
    assert.equal(data.method,'border');
    assert.equal(data.pixels[3],0);
  } finally { await worker.terminate(); }
});
test('Use cutout in exam sizing, converter, compressor, sheet and PDF',()=>withPhoto('subject.jpeg',async(c,s)=>{
  await cutout(c,s);
  const {blob}=await exportPhoto(c,'#FFFFFF','image/png');
  const sourceImg=await decode(blob);
  const file=new File([blob],'prepared.png',{type:blob.type});
  const photo=await compressToTargetRange({sourceImg,targetWidth:240,targetHeight:300,maxBytes:50000});
  assert.ok(photo.achievable && photo.blob.size<=50000);
  await check(photo.blob,'image/jpeg',240,300);
  const exact=await compressToExactKb({sourceImg,maxKb:20,allowDimensionReduction:true});
  assert.ok(exact.achievable && exact.blob.size<=20000);
  const converted=await convertImageFile(file);
  await check(converted.blob,'image/jpeg',320,400);
  const sheet=await createPhotoSheet(sourceImg,{paper:'4x6',widthMm:35,heightMm:45,dpi:150,copies:2,cropArea:{x:4,y:0,width:311,height:400}});
  await check(sheet.individual,'image/jpeg',207,266);
  assert.equal(sheet.layout.positions.length,2);
  const pdf=await imagesToPdf([file,new File([converted.blob],'photo.jpg',{type:'image/jpeg'})]);
  assert.equal((await openPdf(pdf)).getPageCount(),2);
  await writeFile(dir+'prepared.pdf',new Uint8Array(await pdf.arrayBuffer()));
}));
