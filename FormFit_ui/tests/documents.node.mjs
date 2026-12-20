import { register } from 'node:module';
import { writeFile } from 'node:fs/promises';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import { createCanvas } from '@napi-rs/canvas';
import { fixture, check, decode } from './mediaAdapter.mjs';
import * as pdf from '../src/utils/pdfUtils.js';
import { buildDocxBlob, docxToPdf, pdfToDocx } from '../src/utils/docxUtils.js';
import { createPhotoSheet } from '../src/utils/passportUtils.js';
register('./workerUrl.mjs',import.meta.url);
const {renderPdfPagesToImages} = await import('../src/utils/pdfPreview.js');
const mixed = fixture('mixed.pdf');
for (const kind of ['locked','broken','large']) test('TC-PDF reject '+kind,async()=>{
  await assert.rejects(pdf.openPdf(fixture(kind+'.pdf')),kind==='large'?/200 pages/:/encrypted|damaged/);
});
test('TC-PDF merge, order and split', async()=>{
  const merged = await pdf.mergePdfs([mixed,fixture('single.pdf'),mixed]);
  assert.equal((await pdf.openPdf(merged)).getPageCount(),7);
  const reversed = await pdf.transformPdf(mixed,{selection:'2,1',rotation:90});
  const pages = (await pdf.openPdf(reversed)).getPages();
  assert.deepEqual(pages.map(p=>p.getWidth()),[240,160]);
  assert.deepEqual(pages.map(p=>p.getRotation().angle),[90,90]);
  const groups = await pdf.splitPdf(mixed,{every:2});
  for(const [i,group] of groups.entries()) assert.equal((await pdf.openPdf(group.blob)).getPageCount(),2-i);
  for(const output of [await pdf.removePdfPages(mixed,'1'),await pdf.transformPdf(mixed,{selection:'1-2'})])
    assert.equal((await pdf.openPdf(output)).getPageCount(),2);
});
test('TC-PDF images, numbers and watermark',async()=>{
  const pages = await pdf.imagesToPdf([fixture('portrait.jpeg'),fixture('square.png')]);
  const marked = await pdf.addPdfWatermark(await pdf.addPageNumbers(pages),{text:'QA'});
  assert.deepEqual((await pdf.openPdf(marked)).getPages().map(p=>p.getWidth()),[595.28,595.28]);
});
for(const kind of ['scan','single','fields']) test('TC-PDF optimize '+kind,async()=>{
  const input=fixture(kind+'.pdf');
  const output=await pdf.transformPdf(input,{optimize:true});
  console.log(kind,input.size,'=>',output.size,'bytes');
  const result=await pdf.openPdf(output);
  assert.equal(result.getPageCount(),kind==='scan'?2:1);
  if(kind==='fields') assert.equal(result.getForm().getFields().length,1);
});
for(const format of ['image/jpeg','image/png','image/gif']) test('TC-PDF render '+format,async()=>{
  globalThis.window={document,requestAnimationFrame:callback=>setImmediate(callback)};
  const outputs=await renderPdfPagesToImages(mixed,{format,selection:'2,1',scale:1});
  assert.deepEqual(outputs.map(o=>o.pageNumber),[2,1]);
  await check(outputs[0].blob,format,240,160);
  await check(outputs[1].blob,format,160,240);
  const context = createCanvas(160,240).getContext('2d');
  context.drawImage(await decode(outputs[1].blob),0,0);
  assert.ok(context.getImageData(0,0,160,45).data.some((v,i)=>i%4===0 && v<128),'Page lost all text');
});
test('TC-DOCX reject a scan instead of exporting blank paragraphs',async()=>{
  await assert.rejects(pdfToDocx(fixture('scan.pdf')),/OCR/);
});
test('TC-DOCX round trip searchable text',async()=>{
  const file = new File([await buildDocxBlob([['Fixture paragraph']])],'fixture.docx');
  await writeFile('test-results/fixtures/sample.docx',new Uint8Array(await file.arrayBuffer()));
  const output = await docxToPdf(file);
  assert.equal((await pdf.openPdf(output.blob)).getPageCount(),1);
  const back=await pdfToDocx(output.blob);
  const archive=await JSZip.loadAsync(await back.blob.arrayBuffer());
  assert.match(await archive.file('word/document.xml').async('string'),/Fixture paragraph/);
});
for(const [paper,w,h] of [['a4',210,297],['a5',148,210],['4x6',101.6,152.4]]) test('TC-SHEET '+paper,async()=>{
  const {individual,jpg,pdf:sheet,layout}=await createPhotoSheet(await decode(fixture('portrait.jpeg')),
    {paper,widthMm:35,heightMm:45,dpi:150,copies:4});
  assert.equal(layout.positions.length,4);
  await check(individual,'image/jpeg',207,266);
  await check(jpg,'image/jpeg',Math.round(w/25.4*150),Math.round(h/25.4*150));
  const [page]=(await pdf.openPdf(sheet)).getPages();
  assert.ok(Math.abs(page.getWidth()*25.4/72-w)<0.01 && Math.abs(page.getHeight()*25.4/72-h)<0.01);
});
