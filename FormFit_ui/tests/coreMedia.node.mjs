import { decodeHeicToPng } from '../src/utils/heicUtils.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fixture, decode, check } from './mediaAdapter.mjs';
import { compressToTargetRange, compressToExactKb } from '../src/utils/compressionUtils.js';
import { canvasToBlob, detectSignatureBoundingBox, loadImageFromFile, renderImageToCanvas } from '../src/utils/imageUtils.js';
import { convertImageFile } from '../src/utils/batchImageUtils.js';
import { inspectImageBlob } from '../src/utils/imageSafety.js';

const sourceImg = await decode(fixture('landscape.jpg'));
test('TC-RES-001 1920x1080 to 600x400', async () => {
  assert.deepEqual([sourceImg.width, sourceImg.height],[1920,1080]);
  const result = await compressToTargetRange({sourceImg,targetWidth:600,targetHeight:400});
  await check(result.blob,'image/jpeg',600,400);
  console.log('resize bytes', result.blob.size);
});
for (const kb of [10,20,30,50,100,200,500,1024,73]) {
  test('TC-CMP-003 ' + kb + ' KB ceiling', async () => {
    const result = await compressToTargetRange({sourceImg,targetWidth:480,targetHeight:270,maxBytes:kb*1024});
    assert.equal(result.achievable,true);
    await check(result.blob,'image/jpeg',480,270);
    assert.equal(result.actualBytes,result.blob.size);
    assert.ok(result.blob.size <= kb*1024);
    console.log(kb, 'KB =>', result.blob.size, 'bytes');
  });
}
test('TC-CMP-004 dimension reduction only by permission', async () => {
  const opts = {sourceImg, maxKb:10};
  const full = await compressToExactKb(opts);
  assert.equal(full.achievable,false);
  const small = await compressToExactKb({...opts,allowDimensionReduction:true});
  assert.ok(small.achievable && small.reducedDimensions && small.blob.size <= 10000);
  await check(small.blob,'image/jpeg',small.width,small.height);
});
for (const [file,format,w,h] of [
  ['portrait.jpeg','png',350,450],['blue.png','jpeg',360,120],['pattern.webp','jpeg',320,180],
  ['small.jpg','webp',32,20],['square.png','webp',400,400],['tiny.png','png',1,1],
  ['pattern.avif','png',320,180],
]) test('TC-FMT ' + file + ' to ' + format, async () => {
  const result = await convertImageFile(fixture(file),{targetMime:'image/'+format});
  assert.ok(result.name.endsWith('.'+(format==='jpeg'?'jpg':format)));
  await check(result.blob,'image/'+format,w,h);
  if (file==='blue.png') {
    const canvas = renderImageToCanvas(await decode(result.blob),{});
    assert.ok(canvas.getContext('2d').getImageData(0,0,1,1).data[0] > 248);
  }
});
test('TC-RES-003 high resolution downscale', async () => {
  const output = await convertImageFile(fixture('large.jpg'),{renderOptions:{targetWidth:512,targetHeight:384}});
  await check(output.blob,'image/jpeg',512,384);
});
for (const name of ['blue.png','black.png']) test('TC-SIG ink bounds and export ' + name, async () => {
  const image = await decode(fixture(name));
  const area = detectSignatureBoundingBox(image);
  assert.ok(area.x<=16 && area.x+area.width>336 && area.y<=29 && area.y+area.height>88 && area.height<120);
  const canvas = renderImageToCanvas(image,{cropArea:area,grayscale:true,brightness:105,contrast:110});
  const pixel = canvas.getContext('2d').getImageData(67-area.x,29-area.y,1,1).data;
  assert.ok(pixel[3]>0 && pixel[0]<200);
  await check(await canvasToBlob(canvas,'image/png'),'image/png',area.width,area.height);
});
for (const name of ['broken.jpg','unsupported.txt','wrong.jpg','empty.png']) test('TC-COM reject ' + name, async () => {
  await assert.rejects(loadImageFromFile(fixture(name)));
});
test('TC-COM reject >50 MiB', async () => {
  await assert.rejects(inspectImageBlob(new Blob([new Uint8Array(50*1024*1024+1)])), /50 MB/);
});
test('TC-CROP known top right region and alpha', async () => {
  const canvas = renderImageToCanvas(sourceImg,{cropArea:{x:1080,y:30,width:160,height:90},rotation:90});
  assert.ok(canvas.getContext('2d').getImageData(16,16,1,1).data[0]>185);
  await check(await canvasToBlob(canvas,'image/png'),'image/png',90,160);
  const alpha = renderImageToCanvas(await decode(fixture('blue.png')),{targetWidth:180,targetHeight:60});
  assert.equal(alpha.getContext('2d').getImageData(0,0,1,1).data[3],0);
});

test('TC-HEIC local preflight refuses bad files before decoding',async()=>{
  for(const bad of [fixture('empty.png'), fixture('wrong.jpg'), {size:52428801}]) {
    await assert.rejects(decodeHeicToPng(bad),/HEIC/);
  }
});
