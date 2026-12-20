import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { fixture } from './mediaAdapter.mjs';
import { imagesToPdf, openPdf, splitPdf } from '../src/utils/pdfUtils.js';

const dir = 'test-results/tool-audit/';
await mkdir(dir, {recursive:true});
const jpeg = new File([fixture('portrait.jpeg')], 'फ़ोटो copy.JPEG', {type:'image/jpeg'});
for (const [name, files, settings] of [
  ['letter', [jpeg], {paper:'letter', orientation:'landscape', margin:36, scale:75}],
  ['auto', ['landscape.jpg', jpeg, jpeg], {orientation:'auto'}],
  ['original', ['oriented.jpg','blue.png'], {paper:'original',margin:0}],
  ['a4',['large.jpg'],{}],
  ['a5',['small.jpg'],{paper:'a5',orientation:'landscape'}],
]) test('PDF layout '+name, async()=>{
  const progress=[];
  const blob=await imagesToPdf(files.map(f=>typeof f==='string'?fixture(f):f), p=>progress.push(p), settings);
  assert.equal(blob.type,'application/pdf');
  assert.equal(progress.at(-1),100);
  assert.equal((await openPdf(blob)).getPageCount(),files.length);
  await writeFile(dir+name+'.pdf',new Uint8Array(await blob.arrayBuffer()));
});
for (const name of ['empty.png','wrong.jpg','unsupported.txt','broken.jpg','pattern.webp'])
  test('Reject '+name,()=>assert.rejects(imagesToPdf([fixture(name)])));
test('Reject false MIME, invalid margins and invalid scale',async()=>{
  await assert.rejects(imagesToPdf([new File([jpeg],'a.jpg',{type:'image/png'})]));
  await assert.rejects(openPdf(new File([fixture('mixed.pdf')],'test.jpg')));
  for(const settings of [{margin:-1},{margin:''},{scale:101},{paper:'bad'}])
    await assert.rejects(imagesToPdf([jpeg],undefined,settings));
});
test('Cancel between pages',async()=>{
  const c = new AbortController();
  await assert.rejects(imagesToPdf([jpeg,jpeg],()=>c.abort(),{signal:c.signal}),{name:'AbortError'});
  await assert.rejects(splitPdf(fixture('mixed.pdf'),{signal:c.signal}),{name:'AbortError'});
});
