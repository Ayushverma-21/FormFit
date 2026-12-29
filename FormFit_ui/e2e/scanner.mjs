import {preview} from 'vite';
import {chromium,webkit,devices} from 'playwright-core';
import {readFileSync} from 'node:fs';
import {PDFDocument} from 'pdf-lib';
import assert from 'node:assert/strict';
import {chooseLanguage} from './language.mjs';
const server=await preview({preview:{port:4191,host:'127.0.0.1',strictPort:false}});
const url=server.resolvedUrls.local[0]+'document-scanner';
const expected='https://form-fit-blue.vercel.app/document-scanner';
function mock(){
 window.calls=[];window.stops=0;window.scene='empty';
 Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.copied=text}});
 Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:{
 enumerateDevices:async()=>[{kind:'videoinput'},{kind:'videoinput'}],
 getUserMedia:async options=>{
 window.calls.push(options);
 if(window.denied)throw new DOMException('',window.denied);
 const c=document.createElement('canvas');c.width=640;c.height=720;
 const ctx=c.getContext('2d');let i=0;
 function draw(){
 ctx.fillStyle='#303030';ctx.fillRect(0,0,640,720);
 if(window.scene==='empty')return;
 const offset=window.scene==='moving'?Math.round(Math.sin(++i*0.64)*46):0;
 ctx.fillStyle='white';ctx.fillRect(64+offset,70,512,580);
 ctx.fillStyle='black';ctx.font='bold 32px sans-serif';ctx.fillText('FormFit '+window.calls.length,110+offset,160);
 }
 draw();const interval=setInterval(draw,50);
 const stream=c.captureStream(20);const track=stream.getVideoTracks()[0];
 const stop=track.stop.bind(track);
 track.stop=()=>{clearInterval(interval);stop();window.stops++};
 track.getSettings=()=>({facingMode:options.video.facingMode.exact||'environment'});
 track.getCapabilities=()=>({torch:true});
 track.applyConstraints=async c=>window.torch=c.advanced[0].torch;
 if(window.delay)await new Promise(resolve=>setTimeout(resolve,500));
 return stream;
 }}});
}
const btn=(p,name)=>p.getByRole('button',{name,exact:true});
const fit=async p=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
async function desktop(browser){
 const p=await browser.newPage({hasTouch:true,viewport:{width:1440,height:900}});
 const heavy=[];p.on('request',r=>{if(/opencv|scan-detector|\/Scanner-|pdf-lib|pdf\.worker|pdfPreview/i.test(r.url()))heavy.push(r.url())});
 await p.addInitScript(mock);await p.goto(url.replace('/document','/tools/document'));
 await p.locator('main figure svg').waitFor();
 assert.ok(!await p.evaluate(()=>document.documentElement.classList.contains('dark')));
 assert.equal(await p.evaluate(()=>document.documentElement.lang),'en');
 await p.locator('main figure svg').screenshot({path:'test-results/scanner-qr.png'});
 await btn(p,'Copy scanner link').click();
 assert.equal(await p.evaluate(()=>window.copied),expected);
 for(const width of [320,390,768,1024,1440,1920]){
 await p.setViewportSize({width,height:810});await fit(p);
 assert.equal(await p.locator('main input[type=file], video').count(),0);
 assert.equal(await p.getByRole('button',{name:/Start Scanning/}).count(),0);
 assert.equal(await p.locator('main figure svg').count(),1);
 }
 await p.locator('#theme').click();
 assert.ok(await p.evaluate(()=>document.documentElement.classList.contains('dark')));
 await chooseLanguage(p.locator('#language'),'hi');
 await p.waitForFunction(()=>document.documentElement.lang==='hi');
 await btn(p,'स्कैनर लिंक कॉपी करें').waitFor();
 assert.deepEqual(heavy,[]);assert.equal(await p.evaluate(()=>window.calls.length),0);
 console.log('Desktop QR, clipboard, alias, six widths, Hindi, theme and asset gate passed');await p.close()
}
async function mobile(browser,descriptor){
 const p=await browser.newPage(devices[descriptor]);p.setDefaultTimeout(13000);
 const button=name=>btn(p,name),click=name=>button(name).click();
 const posts=[];p.on('request',r=>{if(r.method()==='POST')posts.push(r.url())});
 p.on('pageerror',e=>console.error(e.message));
 // Windows WebKit reports zero touch points even for the iPhone descriptor.
 if(descriptor.startsWith('iPhone'))await p.addInitScript(()=>Object.defineProperty(navigator,'maxTouchPoints',{value:5}));
 await p.addInitScript(mock);await p.goto(url);

 await button('Start Scanning').waitFor();await fit(p);
 assert.equal(await p.evaluate(()=>calls.length),0);
 await p.locator('main input[type=file]').first().setInputFiles({name:'bad.png',mimeType:'image/png',buffer:Buffer.from('bad')});
 await p.locator('main [role=alert]').first().waitFor();
 await p.evaluate(()=>window.denied='NotAllowedError');
 await click('Start Scanning');await p.getByText(/Camera permission was denied/).waitFor();
 console.log(descriptor,'corruption, denied OK');
 await p.evaluate(()=>window.denied=null);
 if(!await p.evaluate(()=>!!HTMLCanvasElement.prototype.captureStream)){await p.close();return}
 await click('Start Scanning');await click('Flashlight');
 assert.ok(await p.evaluate(()=>torch));
 await click('Switch camera');
 await p.waitForFunction(()=>window.calls.length===3&&window.stops===1);
 assert.ok(await p.evaluate(()=>calls[1].video.facingMode.ideal==='environment'&&calls[2].video.facingMode.exact==='user'&&!calls[2].audio));
 await p.setViewportSize({width:820,height:390});await fit(p);
 await click('Capture');await button('Corner 1').waitFor();
 assert.equal(await p.evaluate(()=>stops),2);
 await p.setViewportSize({width:390,height:844});
 await button('Corner 1').press('ArrowRight');await click('Rotate left');await click('Reset changes');
 await p.locator('main input[type=range]').first().fill('20');await p.getByRole('combobox',{name:'Mode'}).selectOption('Enhance');
 await click('Confirm page');await click('Add another page');await click('Auto');
 await p.waitForTimeout(1700);assert.ok(await button('Capture').isVisible());
 await p.evaluate(()=>window.scene='moving');await p.locator('[data-detection=detected]').waitFor();
 await p.waitForTimeout(2100);assert.ok(await button('Capture').isVisible());
 await p.evaluate(()=>window.scene='stable');await button('Corner 1').waitFor();
 assert.equal(await p.evaluate(()=>stops),3);
 console.log(descriptor,'live manual, switching, torch and stable-only auto capture OK');
 await click('Confirm page');await click('Later 1');await click('Earlier 2');await click('Edit 1');await click('Retake');
 await click('Start Scanning');await click('Capture');await click('Confirm page');
 await button('Page 2').waitFor();assert.equal(await button('Page 3').count(),0);
 for(const [label,value] of [['Paper','Letter'],['Orientation','landscape'],['Quality','standard']])await p.getByRole('combobox',{name:label}).selectOption(value);
 await p.getByLabel('Filename').fill('My Scan');await click('Create PDF');
 await p.waitForFunction(()=>document.querySelector('canvas[aria-label="PDF page"]')?.width>0&&document.querySelector('canvas[aria-label="PDF page"]').width!==300);
 await click('Next');
 const [d]=await Promise.all([p.waitForEvent('download'),p.locator('main a[download$=".pdf"]').click()]);
 assert.equal(d.suggestedFilename(),'My Scan.pdf');
 await d.saveAs('test-results/scanner-'+descriptor+'.pdf');
 const bytes=readFileSync(await d.path()),pdf=await PDFDocument.load(bytes);
 assert.equal(pdf.getPageCount(),2);assert.deepEqual(pdf.getPage(0).getSize(),{width:792,height:612});
 assert.ok((await p.locator('#scan-export').innerText()).replaceAll(',','').includes(String(bytes.length)));
 await click('Delete 1');await button('Page 2').waitFor({state:'detached'});
 assert.equal(await p.locator('main a[download$=".pdf"]').count(),0);
 await click('Add another page');await button('Flashlight').waitFor();await click('Back');
 await p.evaluate(()=>window.delay=true);await click('Add another page');await click('Back');
 await p.waitForFunction(()=>stops===6);
 await click('Add another page');await button('Flashlight').waitFor();
 await p.evaluate(()=>{history.pushState({},'','/pdf-tools');dispatchEvent(new PopStateEvent('popstate'))});
 await p.waitForFunction(()=>stops===7);
 assert.deepEqual(posts,[]);console.log(descriptor,bytes.length,'bytes, preview, retake, reorder, deletion, navigation cleanup OK');await p.close();
}
try{
 for(const engine of process.argv.includes('--webkit')?[webkit]:[chromium,webkit]){
 const b=await engine.launch();try{
 if(engine===chromium)await desktop(b);
 await mobile(b,engine===chromium?'Pixel 5':'iPhone 13');
 }finally{await b.close()}
 }
}finally{await server.close()}
