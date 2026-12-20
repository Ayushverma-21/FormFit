import { test } from 'node:test';
import './watermarkFont.mjs';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import {fixture,check,decode} from './mediaAdapter.mjs';
import {createZipBlob} from '../src/utils/zipUtils.js';
import {readImageExif} from '../src/utils/exifReader.js';
import {convertImageFile} from '../src/utils/batchImageUtils.js';
import {canvasToBlob,renderImageToCanvas} from '../src/utils/imageUtils.js';
import {compressToTargetRange} from '../src/utils/compressionUtils.js';
import {applyWatermark} from '../src/utils/watermarkUtils.js';
import {fitImageToFrame} from '../src/utils/socialUtils.js';

test('TC-ZIP collision between a generated suffix and an existing name',async()=>{
  const entries=[];
  for(const [source,name] of [['blue.png','a.jpg'],['square.png','a.jpg'],['portrait.jpeg','a-2.jpg']]){
    const result=await convertImageFile(fixture(source));
    await check(result.blob,'image/jpeg',result.width,result.height);
    entries.push({name,blob:result.blob});
  }
  const zip=await JSZip.loadAsync(await (await createZipBlob(entries)).arrayBuffer());
  const files=Object.values(zip.files);
  assert.equal(files.length,3);
  for(const [i,file] of files.entries()) assert.deepEqual(await file.async('uint8array'),new Uint8Array(await entries[i].blob.arrayBuffer()));
});
test('TC-EXIF axes and GPS removal',async()=>{
  const file=fixture('oriented.jpg');
  const tags=readImageExif(await file.arrayBuffer());
  assert.equal(tags.find(t=>t.name==='Orientation').value,6);
  assert.ok(tags.some(t=>t.group==='GPS'));
  const {blob}=await convertImageFile(file);
  await check(blob,'image/jpeg',80,120);
  assert.equal(readImageExif(await blob.arrayBuffer()).length,0);
});
test('TC-EDIT flip, rotate, adjust and watermark pixels',async()=>{
  const image=await decode(fixture('square.png'));
  const rgb=canvas=>Array.from(canvas.getContext('2d').getImageData(20,20,1,1).data.slice(0,3));
  const flip=renderImageToCanvas(image,{flipH:true});
  assert.ok(rgb(flip)[0]>190);
  assert.ok(rgb(renderImageToCanvas(image,{flipV:true}))[1]>140);
  const rotated=renderImageToCanvas(image,{rotation:90});
  assert.ok(rgb(rotated)[1]>140);
  const adjusted=renderImageToCanvas(image,{saturation:0,brightness:75,contrast:90});
  assert.ok(Math.abs(rgb(adjusted)[0]-rgb(adjusted)[2])<=1);
  const marked=applyWatermark(flip,{kind:'text',text:'QA',position:'tile',opacity:100,sizePercent:8});
  const encoded=await canvasToBlob(marked,'image/png');
  await check(encoded,'image/png',400,400);
  assert.notDeepEqual(await encoded.arrayBuffer(),await (await canvasToBlob(flip,'image/png')).arrayBuffer());
  const social=fitImageToFrame(image,{width:720,height:405,mode:'contain',backgroundColor:'#FFFFFF'});
  await check(await canvasToBlob(social,'image/jpeg'),'image/jpeg',720,405);
});
test('TC-EXAM two manual input files with custom byte ceilings',async()=>{
  for(const [name,targetWidth,targetHeight,maxBytes] of [['portrait.jpeg',350,450,100000],['blue.png',360,120,20000]]){
    const result=await compressToTargetRange({sourceImg:await decode(fixture(name)),targetWidth,targetHeight,maxBytes});
    assert.ok(result.achievable && result.blob.size<=maxBytes);
    await check(result.blob,'image/jpeg',targetWidth,targetHeight);
  }
});
