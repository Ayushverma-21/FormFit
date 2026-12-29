// Synthetic DOM and native codecs. No remote server or real user files.
import { register } from 'node:module';
import { resolveObjectURL } from 'node:buffer';
import { mkdirSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { JSDOM } from 'jsdom';
import { createCanvas } from '@napi-rs/canvas';
import { fixture, decode } from './mediaAdapter.mjs';
import { inspectImageBlob } from '../src/utils/imageSafety.js';
import { availableTools } from '../src/features/foundation/catalog.js';
import JSZip from 'jszip';

register('./workerUrl.mjs',import.meta.url);
const dom = new JSDOM('<!doctype html><html><body></body></html>', {url:'http://localhost:3000',pretendToBeVisual:true});
const { window } = dom;
for (const name of ['window','document','Element','HTMLElement','Node','HTMLCanvasElement','getComputedStyle','localStorage','requestAnimationFrame','cancelAnimationFrame']) globalThis[name] = window[name];
window.matchMedia=()=>({matches:true,addEventListener(){},removeEventListener(){}});
window.scrollTo=()=>{};
window.URL = URL;
class Reader {
  async readAsArrayBuffer(file) {
    this.result = await file.arrayBuffer();
    this.onload?.({target:this});
  }
}
globalThis.FileReader=Reader;
const canvases = new WeakMap();
function surface(el) {
  if(!canvases.has(el)) canvases.set(el,createCanvas(el.width,el.height));
  const c=canvases.get(el);
  if(c.width!==el.width) c.width=el.width;
  if(c.height!==el.height) c.height=el.height;
  return c;
}
HTMLCanvasElement.prototype.getContext=function(){
  const ctx=surface(this).getContext('2d');
  if(!ctx.wrapped) {
    const draw=ctx.drawImage.bind(ctx);
    ctx.drawImage=(arg,...args)=>draw(canvases.get(arg)||arg,...args);
    ctx.wrapped=true;
  }
  return ctx;
};
HTMLCanvasElement.prototype.toBlob=function(...args){return surface(this).toBlob(...args);};
HTMLCanvasElement.prototype.toDataURL=function(...args){return surface(this).toDataURL(...args);};
const downloads=[];
window.HTMLAnchorElement.prototype.click=function(){
  const blob=resolveObjectURL(this.href);
  assert.ok(blob?.size && this.download);
  downloads.push({name:this.download,blob});
};
const {mount,cleanup,fireEvent,goTo}=await import('../node_modules/.formfit-audit.mjs');
const folder='test-results/tool-audit/';
mkdirSync(folder,{recursive:true});
const $=selector=>document.querySelector(selector);
const all=selector=>[...document.querySelectorAll(selector)];
const buttons=()=>all('main button, main a[download]');
const button=re=>buttons().find(b=>re.test(b.textContent.trim()) && !b.disabled);
const change=(el,value)=>fireEvent.change(el,{target:{value}});
const click=el=>{assert.ok(el,'Button missing');if (el.matches('a[download]')) el.click(); else fireEvent.click(el);};
const issue=()=>all('[role=alert]').map(el=>el.textContent).join(' ').slice(0,160);
async function until(fn,ms=10000) {
  const start=Date.now();
  while(!fn()) {
    if(issue() || Date.now()-start>ms) throw Error(issue()||'Timed out: '+buttons().map(b=>b.textContent.trim()).join('|').slice(-200));
    await delay(20);
  }
}
const choose=(el,files,drop=false)=>{
  if(drop) fireEvent.drop(el.closest('label,[role=button]')||el.parentElement,{dataTransfer:{files}});
  else fireEvent.change(el,{target:{files}});
};
const filesFor = t=>{
  const s=t.slug;
  const name=({
    'word-to-pdf':'sample.docx','jpg-to-pdf':'portrait.jpeg','svg-converter':'shape.svg',
    'heic-converter':'sample.heic','webp-to-jpg':'pattern.webp','signature-resizer':'blue.png',
    'passport-photo-maker':'portrait.jpeg','passport-photo-print-sheet':'portrait.jpeg',
    'white-background':'subject.jpeg','png-to-svg':'tiny.png','exam-photo-signature':'square.png',
  })[s] || (s.startsWith('png-to-')?'square.png':t.category==='pdf'?'mixed.pdf':'small.jpg');
  const files=[fixture(name)];
  if(s==='merge-pdf') files.push(fixture('single.pdf'));
  if(s==='collage-maker'||s==='bulk-image-compressor'||s==='bulk-image-resizer') files.push(fixture('small.jpg'));
  return files;
};
async function verify(item,slug,index) {
  const {blob,name}=item;
  const ext=name.split('.').pop().toLowerCase();
  const data=Buffer.from(await blob.arrayBuffer());
  const detail={name,type:blob.type,bytes:blob.size};
  if(['png','jpeg','jpg','webp','gif'].includes(ext)) {
    const mime='image/'+(ext==='jpg'?'jpeg':ext);
    assert.equal(blob.type,mime);
    const meta=await inspectImageBlob(blob);
    assert.equal(meta.mimeType,mime);
    const decoded=await decode(blob);
    assert.deepEqual([decoded.width,decoded.height],[meta.width,meta.height]);
    detail.pixels=[meta.width,meta.height];
    if(slug==='compress-image-to-kb') assert.ok(blob.size<=50000);
    if(slug.startsWith('resize-image-to-')) assert.ok(blob.size<=availableTools.find(t=>t.slug===slug).kb*1024);
  } else if(ext==='pdf') {
    assert.equal(blob.type,'application/pdf');
    assert.equal(data.subarray(0,5).toString(),'%PDF-');
  } else if(ext==='docx' || ext==='zip') {
    const archive=await JSZip.loadAsync(data,{checkCRC32:true});
    detail.entries=Object.keys(archive.files);
    assert.ok(detail.entries.length);
    if(ext==='docx') assert.match(await archive.file('word/document.xml').async('string'),/Synthetic page/);
  } else if(ext==='svg') assert.match(data.toString(),/<svg/);
  else throw Error('Unknown output '+name);
  writeFileSync(folder+slug+'-'+index+'.'+ext,data);
  return detail;
}

// Navigate on the same router with a PDF generation in flight.
if(process.argv.length===2) {
  mount('/images-to-pdf');
  await until(()=>$('main input[type=file]'));
  choose($('main input[type=file]'),[fixture('landscape.jpg'),fixture('portrait.jpeg')]);
  await until(()=>button(/^Create PDF/));
  click(button(/^Create PDF/));
  click(button(/^Cancel/));
  assert.equal(all('main ol img').length,0);
  goTo('/merge-pdf');
  await until(()=>buttons().some(b=>b.textContent.includes('Merge PDFs')));
  choose($('main input[type=file]'),[fixture('single.pdf'),fixture('mixed.pdf')]);
  await until(()=>button(/^Merge PDFs/));
  click(button(/^Merge PDFs/));
  goTo('/multiple-images-to-pdf');
  await until(()=>buttons().some(b=>b.textContent.includes('Create PDF')));
  choose($('main input[type=file]'),[new File([fixture('portrait.jpeg')],'फ़ोटो test.JPEG',{type:'image/jpeg'})]);
  await until(()=>button(/^Create PDF/));
  click(button(/^Create PDF/));
  await until(()=>button(/^Download$/));
  click(button(/^Download$/));
  click(button(/^Download$/));
  assert.equal(downloads.length,1);
  assert.equal(downloads[0].name,'फ़ोटो test.pdf');
  await verify(downloads[0],'unicode',0);
  cleanup();
}
const rows=[];
// Model, video and scanner flows run in e2e/studio.mjs with real browser workers.
for(const tool of availableTools.filter(t=>!t.engine)) {
  const s=tool.slug;
  if(process.argv.length>2 && !process.argv.slice(2).includes(s))continue;
  const row={slug:s};
  rows.push(row);
  downloads.length=0;
  try {
    mount(tool.route);
    await until(()=>$('main input[type=file]'));
    for(const drop of [false,true]) {
      downloads.length=0;
      const inputs=all('main input[type=file]');
      if(s==='heic-converter') {
        choose(inputs[0],[new File([fixture('small.jpg')],'wrong.heic',{type:'image/heic'})]);
        click(button(/^Convert/));
        await until(()=>/not HEIC|supported HEIC/.test($('main').textContent));
        row.rejected=true;
        row.blocked='Invalid HEIC rejected. Valid HEIC needs the Playwright worker test.';
        break;
      }
      const source=filesFor(tool);
      choose(inputs[0],source,drop);
      if(s==='exam-photo-signature') {
        choose(inputs[1],[fixture('blue.png')],drop);
        await until(()=>all('main input[aria-label$="minimum KB"]').length===2);
      }
      await delay(110);
      if(issue()) throw Error(issue());
      if(s==='image-cropper') click(button(/^Freeform/));
      if(s==='meme-generator') change($('main form input:not([type=file])'),'Example');
      if(s==='remove-pdf-pages') change($('main input:not([type=file])'),'2');
      if(['organize-pdf','extract-pdf-pages'].includes(s)) change($('main input[placeholder="3,1-2"]'),s==='organize-pdf'?'3,1,2':'2,1');
      if(s==='jpg-to-pdf') {
        choose(inputs[0],[fixture('oriented.jpg'),fixture('square.png')],true);
        await until(()=>all('main ol li').length===3);
        click(button(/^Move earlier/));
        click(all('main ol li')[2].querySelector('button:last-child'));
        assert.equal(all('main ol img').length,2);
        change($('main select'),'a5');
      }
      const primary=()=>buttons().find(b=>b.classList.contains('ff-btn-primary') && !b.disabled && !/KB$|^Download all|^\d+°/.test(b.textContent.trim()));
      if(s==='color-picker') await until(()=>$('main output')?.textContent.includes(':1'));
      else {
        const action=()=>button(/^(Process & Validate|Generate Preview|Resize Signature|Convert to |Compress to target|Generate sheet|Create preview|Process photo and signature|Crop Image|Generate \d+ size)/i)||primary();
        await until(action);
        click(action());
        if(s==='pdf-page-counter') await until(()=>/Pages:\s*3/.test($('main').textContent));
        else {
          await until(()=>downloads.length || button(/^(Download(?! all| both)|Individual JPG)/),15000);
          if(s==='bulk-image-compressor') await until(()=>button(/^Download all as ZIP .*2/));
          if(s==='white-background') {
            const [colour,format]=all('main select');
            const preview=()=>$('main img[alt="Processed photo"]');
            assert.ok(preview());
            const mask=$('main canvas');
            const bytes=()=>mask.getContext('2d').getImageData(0,0,320,400).data;
            const initial=bytes();
            assert.equal(initial[3],0);
            assert.equal(initial[(142*320+160)*4+3],255);
            for(const value of ['#ADD8E6','#0000FF','#FF0000','custom','transparent','#FFFFFF']) {
              change(colour,value);
              await until(()=>preview() && button(/^Download/));
              assert.deepEqual(bytes(),initial);
              if(value==='transparent') assert.ok(format.disabled && format.value==='image/png');
            }
            click(button(/^Download/));
            assert.equal(resolveObjectURL(preview().src).size,downloads[0].blob.size);
            assert.deepEqual(await resolveObjectURL(preview().src).arrayBuffer(),await downloads[0].blob.arrayBuffer());
          }
          if(['jpg-to-pdf','png-to-pdf'].includes(s)) {
            const shown=()=>$('main canvas:not(.hidden)')?.width>0;
            await until(()=>shown() && (s==='png-to-pdf'||button(/^Next page/)));
            if(s==='jpg-to-pdf') {
              click(button(/^Next page/));
              await until(()=>shown() && button(/^Previous page/));
            }
          }
          if(!downloads.length) {
            const targets=buttons().filter(b=>/^(Download(?! all| both)|Individual JPG|Sheet JPG|Sheet PDF)/.test(b.textContent.trim()) && !b.disabled);
            for(const b of targets) click(b);
          }
          await until(()=>downloads.length);
          const zip=button(/^Download (all|both)/);
          if(zip){
            const before=downloads.length;
            click(zip);
            await until(()=>downloads.length>before);
          }
        }
      }
      row.outputs=await Promise.all(downloads.map((item,index)=>verify(item,s,index)));
      if(s==='bulk-image-compressor') assert.equal(row.outputs.length,3);
      const reset=button(/^(Reset$|Clear files$|Choose Different Image$)/i);
      click(reset);
      await delay(20);
      row.reset=!!$('main input[type=file]')&&!button(/^Download(?! full)/);
      assert.ok(row.reset,'Reset did not clear results');
      row[drop?'drop':'picker']=true;
    }
    if(!row.blocked) {
      downloads.length=0;
      const pdf=tool.category==='pdf' && !['jpg-to-pdf','png-to-pdf','word-to-pdf'].includes(s);
      const bad=pdf?fixture('locked.pdf'):s==='word-to-pdf'?new File(['bad'],'bad.docx'):fixture('empty.png');
      choose($('main input[type=file]'),s==='merge-pdf'?[bad,fixture('single.pdf')]:[bad],true);
      await delay(100);
      const processButton=buttons().find(b=>b.classList.contains('ff-btn-primary') && !b.disabled);
      if(!issue() && processButton) click(processButton);
      await delay(130);
      assert.equal(downloads.length,0);
      row.rejected=!!issue();
      assert.ok(row.rejected, 'No error shown for invalid input');
      row.ok=row.picker && row.drop;
    }
  }catch(error){row.error=error.message.slice(0,240);process.exitCode=1;}
  finally {
    for(const dismiss of all('[aria-label="Dismiss notification"]')) click(dismiss);
    cleanup();
  }
  console.log(s,row.error||row.blocked||('OK '+row.outputs.length+' reset='+row.reset));
}
writeFileSync(folder+(process.argv.length>2?'subset':'flows')+'.json',JSON.stringify(rows,null,2));
dom.window.close();
