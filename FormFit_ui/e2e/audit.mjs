import { chooseLanguage } from './language.mjs';
// Run against a local Vite preview. Each scenario gets a new browser context.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { PDFDocument } from 'pdf-lib';
import { foundationTools, fileSizeTools } from '../src/features/foundation/catalog.js';
import { inspectImageBytes } from '../src/utils/imageSafety.js';
const require = createRequire(import.meta.url);
const playwright = require('playwright-core');
const origin = process.env.QA_DOCKER ? 'http://127.0.0.1:4310' : 'http://127.0.0.1:'+(process.env.QA_PORT||'4173');
const widths = [320,360,375,390,414,425,480,640,767,768,769,820,1023,1024,1025,1152,1223,1279,1280,1440,1920];
const files = name => 'test-results/fixtures/'+name;
const out = 'test-results/e2e';
mkdirSync(out,{recursive:true});
const results = [];
const record = row => {
  results.push(row);
  writeFileSync(out+'/results.json', JSON.stringify(results,null,2));
  console.log(row.engine,row.id,row.status,row.error || '');
  if(row.status!=='passed') process.exitCode=1;
};

for (const engine of process.argv.length>2 ? process.argv.slice(2) : ['chromium','firefox','webkit']) {
  let browser;
  try {
    const options = {};
    if (engine === 'chromium' && process.env.QA_CHROME) options.channel = 'chrome';
    if (engine === 'firefox') {
      // Keep Firefox's other internal viewers, but send WebP to Playwright's download handler.
      options.firefoxUserPrefs = { 'browser.download.viewableInternally.enabledTypes': 'xml,svg,avif,jxl' };
    }
    browser=await playwright[engine].launch(options);
  } catch (error) {
    record({engine,id:'launch',status:'blocked',error:error.message.split('\n')[0]});
    continue;
  }
  async function run(id,path,exercise,device) {
    if (process.env.QA_FOCUS && !new RegExp(process.env.QA_FOCUS).test(id)) return;
    const row={engine,id,path,status:'passed',errors:[]};
    const context=await browser.newContext({...playwright.devices[device],reducedMotion:'reduce',locale:'en-IN',acceptDownloads:true});
    const page=await context.newPage();
    page.setDefaultTimeout(12000);
    page.on('pageerror',err=>row.errors.push(err.name));
    page.on('console',msg=>{ if(msg.type()==='error') row.errors.push('console error'); });
    page.on('requestfailed',req=>{ if(!req.failure()?.errorText.includes('ABORT')) row.errors.push('failed '+req.resourceType()); });
    page.on('response',res=>{ if(res.status()>=400) row.errors.push('HTTP '+res.status()); });
    await context.route('**/*',async route=>{
      const request=route.request(), url=new URL(request.url());
      if(url.protocol==='blob:' || url.protocol==='data:') return route.continue();
      if (url.origin==='https://fonts.googleapis.com' && url.pathname==='/css2'
          && request.resourceType()==='stylesheet' && request.method()==='GET'
          && [...url.searchParams.keys()].every(k=>['family','display'].includes(k))) {
        row.externalFontsIntercepted=true;
        return route.fulfill({contentType:'text/css',body:''});
      }
      if(url.origin!==origin || request.method()!=='GET' || request.postDataBuffer() ||
        /landscape\.jpg|blue\.png|\.pdf$|base64/i.test(decodeURIComponent(url.search+url.pathname))) {
        row.errors.push('unexpected request '+request.resourceType());
        return route.abort();
      }
      if (url.pathname.startsWith('/api/')) {
        row.errors.push('Unexpected backend request ' + url.pathname);
        return route.abort();
      }
      return route.continue();
    });
    try {
      await page.goto(origin+path);
      await page.locator('main h1').first().waitFor();
      row.navigationMs=await page.evaluate(()=>performance.getEntriesByType('navigation')[0].duration);
      if (!id.startsWith('consent-')) await page.getByRole('button',{name:'Reject All'}).click();
      await exercise(page,row);
      assert.deepEqual(row.errors,[]);
    } catch(error) {
      row.status='failed';row.error=(error.stack || error.message).slice(0,3000);
      await page.screenshot({path:out+'/'+engine+'-'+id+'.png',timeout:5000}).catch(()=>{});
    } finally {record(row);await context.close();}
  }

  async function openFooterGroup(page, id) {
    const button=page.locator('footer [aria-controls="footer-'+id+'"]');
    if (await button.isVisible() && await button.getAttribute('aria-expanded')==='false') {
      await button.focus();
      await button.press('Enter');
      await page.locator('#footer-'+id+' a').first().waitFor();
    }
  }

  await run('footer','/faq',async page=>{
    const footer=page.locator('footer');
    for (const width of widths) {
      await page.setViewportSize({width,height:780});
      for (const lang of ['en','hi']) {
        await chooseLanguage(footer.locator('#footer-language'),lang);
        await page.waitForSelector('html[lang='+lang+']');
        for (const dark of [false,true]) {
          if (await page.locator('html').evaluate(el=>el.classList.contains('dark'))!==dark) {
            await footer.locator('button[title]').click();
          }
          await page.waitForFunction(expected=>document.documentElement.classList.contains('dark')===expected,dark);
          for(const id of ['popular','explore','resources','legal']) await openFooterGroup(page,id);
          const layout=await footer.evaluate(el=>{
            const logo=el.querySelector('.ff-brand-logo');
            const bounds=el.getBoundingClientRect();
            return {
              width:logo.getBoundingClientRect().width, loaded:logo.querySelector('img').naturalWidth>0,
              columns:getComputedStyle(el.querySelector('.ff-footer-grid')).gridTemplateColumns.split(' ').length,
              overflow:el.scrollWidth>el.clientWidth || [...el.querySelectorAll('a,button,select,p')].some(item=>{
                const box=item.getBoundingClientRect();
                return box.width && (box.right>bounds.right+1 || box.left<bounds.left-1);
              }),
            };
          });
          assert.ok(layout.loaded && layout.width>=160 && layout.width<=180);
          assert.equal(layout.columns,width<768?1:width<1024?2:5,`footer at ${width}px (${lang}, dark=${dark}) has ${layout.columns} columns`);
          assert.equal(layout.overflow,false);
          if(width<768) {
            for (const button of await footer.locator('.ff-footer-group button[aria-expanded]').all()) {
              await button.press('Space');
              assert.equal(await button.getAttribute('aria-expanded'),'false');
              await page.locator('#'+await button.getAttribute('aria-controls')+' a').first().waitFor({state:'hidden'});
            }
          }
          await footer.locator('.ff-footer-top').click();
          await page.waitForFunction(()=>scrollY===0);
          assert.equal(new URL(page.url()).pathname,'/faq');
        }
      }
    }
  });

  for (const width of [320,390,768,1280]) {
    await run('consent-'+width,'/privacy',async (page,row)=>{
      await page.setViewportSize({width,height:640});
      const customize=page.getByRole('button',{name:'Customize Preferences'});
      await customize.click();
      const modal=page.getByRole('dialog');
      assert.equal(await modal.getByRole('switch',{checked:false}).count(),3);
      assert.ok(await modal.evaluate(el=>el.scrollWidth<=el.clientWidth && el.getBoundingClientRect().bottom<=innerHeight));
      await page.keyboard.press('Escape');
      await modal.waitFor({state:'detached'});
      assert.ok(await customize.evaluate(el=>document.activeElement===el), 'focus should return to preferences opener');
      await page.getByRole('button',{name:'Reject All'}).click();
      await page.reload();
      await openFooterGroup(page,'legal');
      await page.locator('footer').getByRole('button',{name:'Cookie Settings'}).click();
      await modal.waitFor();
      assert.equal(await modal.getByRole('switch',{checked:true}).count(),1);
      assert.ok(!row.externalFontsIntercepted);
    });
  }
  await run('consent-pending-update','/privacy',async page=>{
    await page.setViewportSize({width:320,height:640});
    // Make an update available on load regardless of browser cache timing.
    await page.addInitScript(() => {
      const registration = Object.assign(new EventTarget(), { waiting: {} });
      const serviceWorker = Object.assign(new EventTarget(), {
        controller: {},
        register: async () => registration,
      });
      Object.defineProperty(navigator, 'serviceWorker', { value: serviceWorker });
    });
    await page.reload();
    const update = page.getByText('Update ready.', {exact:false});
    const reject = page.getByRole('button',{name:'Reject All'});
    await reject.waitFor();
    assert.equal(await update.isVisible(),false);
    await reject.click();
    await update.waitFor();
    await openFooterGroup(page,'legal');
    await page.locator('footer').getByRole('button',{name:'Cookie Settings'}).press('Enter');
    await page.getByRole('dialog').waitFor();
    assert.equal(await update.isVisible(),false);
    await page.keyboard.press('Escape');
    await update.getByRole('button',{name:'Later'}).click();
    await update.waitFor({state:'detached'});
  });
  const layout=async(page,row)=>{
    for(const width of widths) {
      await page.setViewportSize({width,height:850});
      const issues=await page.evaluate(async()=>{
        await document.fonts.ready;
        const errors=[];
        if(document.documentElement.scrollWidth>innerWidth) errors.push('horizontal overflow');
        const header=document.querySelector('header.sticky');
        const logo=header.querySelector('.ff-brand-logo').getBoundingClientRect();
        const search=header.querySelector('[aria-controls=tool-finder]').getBoundingClientRect();
        const menu=header.querySelector('[aria-controls="mobile-navigation"]');
        const nav=header.querySelector('#desktop-navigation').getBoundingClientRect();
        if (matchMedia('(min-width: 1280px)').matches !== (innerWidth >= 1280)) errors.push('desktop media query');
        if ((nav.width > 0) !== (innerWidth >= 1280)) errors.push('desktop breakpoint');
        if (nav.width && (nav.left < logo.right || nav.right > search.left)) errors.push('desktop links overlap');
        if (logo.width < 94 || logo.right > search.left) errors.push('logo collision');
        if (search.width < 36 || search.right > header.querySelector('#theme').getBoundingClientRect().left) errors.push('search button overlap');
        if ((menu.offsetWidth > 0) !== (innerWidth < 1280)) errors.push('menu breakpoint');
        if (header.scrollWidth > header.clientWidth || header.offsetHeight > 72) errors.push('header overflow');
        for(const grid of document.querySelectorAll('.ff-tool-grid,.ff-blog-grid')) {
          const cards=[...grid.querySelectorAll('.ff-listing')].map(c=>c.getBoundingClientRect());
          if(cards.some(c=>Math.abs(c.height-cards[0].height)>1)) errors.push('unequal heights');
          if(cards.some((c,i)=>i && c.top===cards[i-1].top && c.left<cards[i-1].right)) errors.push('overlap');
        }
        for(const el of document.querySelectorAll('main button,main input:not([type=file]),main select,main .ff-listing')) {
          const rect=el.getBoundingClientRect();
          if(rect.width && (rect.right>innerWidth+1 || rect.left< -1)) errors.push('control outside viewport');
        }
        return errors;
      });
      assert.deepEqual(issues,[],row.path+' at '+width+': '+issues.join(', '));
    }
  };
  for(const path of ['/','/all-tools','/image-tools','/pdf-tools','/exam-tools','/articles','/photo-resizer','/merge-pdf','/exam-photo-signature']) {
    await run('layout-'+(path.slice(1)||'home'),path,async(page,row)=>{
      await layout(page,row);
      await page.locator('#theme').click();
      await chooseLanguage(page.locator('#language'),'hi');
      await page.waitForSelector('html.dark[lang=hi]');
      await layout(page,row);
      await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
      row.violations=await page.evaluate(async()=> (await window.axe.run(document,{
        runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}
      })).violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)})));
      assert.deepEqual(row.violations.filter(v=>['critical','serious'].includes(v.impact)),[]);
    });
  }
  for (const width of [390,768,1440]) {
    await run('scroll-'+width,'/image-tools',async page=>{
      await page.setViewportSize({width,height:800});
      const position = async fraction => page.evaluate(async value=>{
        scrollTo({top:Math.round((document.documentElement.scrollHeight-innerHeight)*value),behavior:'instant'});
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
        return scrollY;
      },fraction);
      const check = async (path,top=0)=>{
        await page.waitForURL(origin+path);
        await page.locator('main h1').first().waitFor();
        await page.waitForFunction(y=>Math.abs(scrollY-y)<=1,top);
        await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
        assert.ok(Math.abs(await page.evaluate(()=>scrollY)-top)<=1);
      };
      await check('/image-tools');
      await openFooterGroup(page,'popular');
      const directory = await position(1);
      assert.ok(directory>0);
      await page.locator('footer a[href="/image-compressor"]').click();
      await page.locator('main input[type=file]').first().waitFor({state:'attached'});
      await check('/image-compressor');
      const compressor = await position(0.5);
      await page.goBack();
      await check('/image-tools',directory);
      await page.goForward();
      await check('/image-compressor',compressor);
      await page.locator('main a[href="/signature-resizer"]').click();
      await check('/signature-resizer');
      await position(1);
      await openFooterGroup(page,'legal');
      await page.locator('footer a[href="/privacy"]').click();
      await check('/privacy');
      await position(0.5);
      await page.keyboard.press('Control+k');
      await page.locator('#navigation-search').fill('JPG to PDF');
      await page.keyboard.press('Enter');
      await page.locator('main input[type=file]').first().waitFor({state:'attached'});
      await check('/jpg-to-pdf');
      await page.goto(origin+'/contact#lets-connect');
      await page.locator('#lets-connect').waitFor();
      await page.waitForFunction(()=>document.activeElement.id==='lets-connect');
    });
  }
  await run('discovery','/',async page=>{
    for(const width of widths) {
      await page.setViewportSize({width,height:720});
      const mobile = width < 1280;
      if (mobile) await page.locator('[aria-controls=mobile-navigation]').click();
      const nav = page.locator(mobile ? '#mobile-navigation' : '#desktop-navigation');
      const trigger = nav.getByRole('button',{name:'Image Tools'});
      if (!mobile) {
        await trigger.hover();
        assert.equal(await trigger.getAttribute('aria-expanded'),'false');
        await trigger.press('Enter');
        await page.locator('#nav-image a').first().waitFor();
        await page.keyboard.press('Escape');
        assert.ok(await trigger.evaluate(el=>document.activeElement===el));
      }
      await trigger.click();
      const panel = page.locator(mobile ? '#drawer-image' : '#nav-image');
      await panel.getByRole('link',{name:'Image Compressor',exact:true}).waitFor();
      assert.ok(await panel.evaluate(el => el.scrollWidth<=el.clientWidth && el.getBoundingClientRect().right<=innerWidth));
      await page.keyboard.press('Escape');
      await page.keyboard.press('Control+k');
      const input = page.locator('#navigation-search');
      await input.fill('Railway photo');
      await page.keyboard.press('Enter');
      await page.waitForURL('**/exam-photo-signature');
      await page.locator('main input[type=file]').first().waitFor({state:'attached'});
      assert.equal(await page.locator('#desktop-navigation [aria-controls=nav-exam]').getAttribute('data-active'),'true');
      await page.locator('header a[aria-label=FormFit]').click();
      await page.waitForURL(origin+'/');
    }
  });
  await run('short-navigation','/',async page=>{
    for(const width of [320,375,640,1023]) {
      await page.setViewportSize({width,height:320});
      await page.locator('[aria-controls=mobile-navigation]').click();
      const panel=page.locator('#mobile-navigation');
      await panel.locator('a').last().scrollIntoViewIfNeeded();
      assert.ok(await panel.evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight+1));
      await page.keyboard.press('Escape');
    }
  });
  if(engine!=='firefox') await run('mobile','/',async page=>{
    const menu=page.locator('[aria-controls=mobile-navigation]');
    await menu.click(); await page.locator('#mobile-navigation').waitFor();
    await page.keyboard.press('Escape');
    assert.ok(await menu.evaluate(el=>el===document.activeElement));
  },engine==='webkit'?'iPhone 13':'Pixel 5');

  for(const tool of [...foundationTools,...fileSizeTools]) {
    await run('route-'+tool.slug,'/'+tool.slug,async page=>{
      const input=page.locator('main input[type=file]').first();
      if(tool.slug==='qr-generator')return page.locator('main textarea').fill('FormFit')
      if(tool.mobileOnly){await page.locator('main figure svg').waitFor();return assert.equal(await input.count(),0)}
      if(tool.status==='coming-soon') return assert.equal(await input.count(),0);
      await input.waitFor({state:'attached'});
      assert.ok(await input.isEnabled());
      if(tool.category==='video')return assert.equal(await input.getAttribute('accept'),'video/mp4,video/webm')
      const fixture=tool.slug==='word-to-pdf'?'sample.docx':tool.slug==='svg-converter'?'shape.svg':
        tool.slug==='heic-converter'?'sample.heic':tool.slug.startsWith('png-to-')?'square.png':
        tool.slug.startsWith('webp-to-')?'pattern.webp':tool.slug==='jpg-to-pdf'?'portrait.jpeg':
        tool.category==='pdf'?'mixed.pdf':'small.jpg';
      if(existsSync(files(fixture))) await input.setInputFiles(files(fixture));
    });
  }
  await run('exam-directory','/exam-photo-resizer',async page=>{
    await page.getByLabel('Examination category').selectOption('ssc');
    await page.getByLabel('Examination',{exact:true}).selectOption('ssc-cgl');
    const source = page.getByRole('link',{name:'Official website'});
    assert.equal(new URL(await source.getAttribute('href')).hostname,'ssc.gov.in');
    assert.ok(await page.getByText(/No verified preset is published/).isVisible());
  });
  for (const ext of ['jpg','png']) await run('render-'+ext,'/pdf-to-'+ext,async page=>{
    await page.locator('main input[type=file]').first().setInputFiles(files('mixed.pdf'));
    await page.getByRole('button',{name:'Convert to images',exact:true}).click();
    const [download]=await Promise.all([page.waitForEvent('download'),
      page.getByRole('button',{name:'Download',exact:true}).first().click()]);
    const bytes=readFileSync(await download.path());
    const meta=inspectImageBytes(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));
    assert.equal(meta.mimeType,ext==='jpg'?'image/jpeg':'image/png');
    const image=await loadImage(bytes);
    assert.deepEqual([image.width,image.height],[240,360]);
  });
  await run('exam-drop','/exam-photo-signature',async page=>{
    for(const [panel,name] of [['applicant photo','portrait.jpeg'],['signature','blue.png']]){
      const zone=page.getByRole('button',{name:'Upload '+panel,exact:true});
      await zone.evaluate((el,{name,bytes,type})=>{
        const dataTransfer=new DataTransfer();
        dataTransfer.items.add(new File([new Uint8Array(bytes)],name,{type}));
        el.dispatchEvent(new DragEvent('drop',{dataTransfer,bubbles:true,cancelable:true}));
      },{name,bytes:[...readFileSync(files(name))],type:name.endsWith('.png')?'image/png':'image/jpeg'});
    }
    await page.getByText('portrait.jpeg',{exact:true}).waitFor();
    await page.getByText('blue.png',{exact:true}).waitFor();
    await page.getByRole('button',{name:'Process photo and signature'}).click();
    await page.getByRole('button',{name:'Download Photo',exact:true}).waitFor();
    await page.getByRole('button',{name:'Download Signature',exact:true}).waitFor();
    await page.getByRole('button',{name:'Reset',exact:true}).click();
    assert.equal(await page.locator('main input[type=file]').count(),2);
  });
  for(const device of ['Desktop Chrome','iPhone 13']) await run('background-'+device,'/white-background',async page=>{
    await page.locator('main input[type=file]').setInputFiles(files('subject.jpeg'));
    await page.getByRole('button',{name:'Remove background'}).click();
    const preview=page.locator('main img[alt="Processed photo"]');
    const colour=page.locator('main select').first();
    for(const [value,expected] of [['#FFFFFF',[255,255,255,255]],['#ADD8E6',[173,216,230,255]],['transparent',[0,0,0,0]]]) {
      await preview.waitFor();
      if(value!=='#FFFFFF') {
        // The previous preview can still be visible until the new export starts.
        const previous=await preview.getAttribute('src');
        await colour.selectOption(value);
        await preview.and(page.locator(`[src]:not([src="${previous}"])`)).waitFor();
      }
      await preview.waitFor();
      const url=await preview.getAttribute('src');
      const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download',exact:true}).click()]);
      const bytes=readFileSync(await download.path());
      assert.deepEqual(bytes,Buffer.from(await page.evaluate(async src=>[...new Uint8Array(await (await fetch(src)).arrayBuffer())],url)));
      const canvas=createCanvas(320,400);
      const ctx=canvas.getContext('2d');
      ctx.drawImage(await loadImage(bytes),0,0);
      assert.deepEqual([...ctx.getImageData(0,0,1,1).data],expected);
      assert.equal(ctx.getImageData(160,143,1,1).data[3],255);
    }
    await page.getByRole('button',{name:'Reset',exact:true}).click();
    assert.equal(await preview.count(),0);
  },device);
  for(const device of ['Desktop Chrome','iPhone 13']) await run('create-pdf-'+device,'/jpg-to-pdf',async page=>{
    const input=page.locator('main input[type=file]');
    await input.setInputFiles(files('wrong.jpg'));
    await page.locator('main [role=alert]').first().waitFor();
    await input.setInputFiles(files('portrait.jpeg'));
    await page.locator('main ol img').first().waitFor();
    await input.evaluate((el,bytes)=>{
      const dataTransfer=new DataTransfer();
      dataTransfer.items.add(new File([new Uint8Array(bytes)],'oriented.jpg',{type:'image/jpeg'}));
      el.closest('label').dispatchEvent(new DragEvent('drop',{dataTransfer,bubbles:true,cancelable:true}));
    },[...readFileSync(files('oriented.jpg'))]);
    await page.locator('main ol img').nth(1).waitFor();
    await page.getByLabel('Page size').selectOption('letter');
    await page.getByLabel('Orientation').selectOption('landscape');
    await page.getByRole('button',{name:'Create PDF',exact:true}).click();
    await page.getByRole('button',{name:'Next page'}).click();
    await page.locator('main canvas').waitFor();
    const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download',exact:true}).click()]);
    assert.equal(download.suggestedFilename(),'formfit-images.pdf');
    const doc=await PDFDocument.load(readFileSync(await download.path()));
    assert.equal(doc.getPageCount(),2);
    for(const p of doc.getPages()) assert.deepEqual(p.getSize(),{width:792,height:612});
  },device);
  if(!existsSync(files('sample.heic'))) record({engine,id:'HEIC fixture',status:'blocked'});
  for(const [slug,name,action,mime,convertedName] of [
    ['photo-resizer','landscape.jpg','Process & Validate','image/jpeg'],
    ['signature-resizer','blue.png','Resize Signature',null],
    ['jpg-to-png','small.jpg','Convert to PNG','image/png','small.png'],
    ['png-to-jpg','blue.png','Convert to JPG','image/jpeg','blue.jpg'],
    ['jpg-to-webp','small.jpg','Convert to WEBP','image/webp','small.webp'],
    ['png-to-webp','square.png','Convert to WEBP','image/webp','square.webp'],
    ['webp-to-jpg','pattern.webp','Convert to JPG','image/jpeg','pattern.jpg'],
    ['compress-image-to-kb','small.jpg','Compress to target KB',null],
    ['bulk-image-compressor','square.png','Compress batch','image/jpeg'],
    ...(existsSync(files('sample.heic'))?[['heic-converter','sample.heic','Convert HEIC batch','image/jpeg']]:[]),
    ['merge-pdf','mixed.pdf','Merge PDFs','application/pdf'],
  ]) await run('download-'+slug,'/'+slug,async(page,row)=>{
    const input=page.locator('main input[type=file]').first();
    await input.setInputFiles(mime==='application/pdf'?[files(name),files('single.pdf')]:files(name));
    if(slug==='photo-resizer'){
      await page.getByRole('button',{name:'Aspect Locked'}).click();
      await page.locator('#photo-control-1').fill('600');
      await page.locator('#photo-control-2').fill('400');
    }
    await page.getByRole('button',{name:action,exact:true}).click();
    const control = convertedName
      ? page.getByRole('link',{name:/^Download /i})
      : page.getByRole('button',{name:/^Download(?! all)/i}).first();
    if (convertedName) {
      const preview = page.getByAltText('Converted result');
      await preview.evaluate(image => image.decode());
      assert.equal(await control.getAttribute('href'), await preview.getAttribute('src'));
      assert.equal(await control.getAttribute('download'), convertedName);
    }
    const [download]=await Promise.all([page.waitForEvent('download'),control.click()]);
    if (convertedName) assert.equal(download.suggestedFilename(), convertedName);
    const bytes=readFileSync(await download.path());
    row.outputBytes=bytes.length;
    if(mime==='application/pdf') {
      assert.equal((await PDFDocument.load(bytes)).getPageCount(),4);
    }else{
      const meta=inspectImageBytes(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));
      if(mime) assert.equal(meta.mimeType,mime);
      assert.ok(download.suggestedFilename().toLowerCase().endsWith('.'+meta.mimeType.slice(6).replace('jpeg','jpg')));
      const image=await loadImage(bytes);
      if(slug==='photo-resizer') assert.deepEqual([image.width,image.height],[600,400]);
      if(slug==='compress-image-to-kb') assert.ok(bytes.length<=50000);
    }
  });
  await browser.close();
}
