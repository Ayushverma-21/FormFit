import { primaryItems, desktopWidth } from './navigation.mjs';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { chromium, firefox, webkit } from 'playwright-core';
import { preview } from 'vite';
import { chooseLanguage } from './language.mjs';

const output = 'test-results/navbar';
mkdirSync(output, {recursive:true});
const server = await preview({preview:{host:'127.0.0.1',port:5197,strictPort:true}});
const origin = new URL(server.resolvedUrls.local[0]).origin;
const transparent = 'rgba(0, 0, 0, 0)';
const dark = {
  rest: ['rgb(148, 163, 184)',transparent],
  hover: ['rgb(241, 245, 249)','rgb(28, 41, 59)'],
  active: ['rgb(45, 212, 191)','rgb(28, 41, 59)'],
  mark: 'rgb(45, 212, 191)',
};
const light = {
  rest: ['rgb(15, 23, 42)',transparent],
  hover: ['rgb(15, 118, 110)','rgb(240, 253, 250)'],
  active: ['rgb(15, 118, 110)','rgb(240, 253, 250)'],
  mark: 'rgb(13, 148, 136)',
};

async function verify(browser, name, width) {
  const mobile = width < desktopWidth;
  const page = await browser.newPage({viewport:{width,height:850},hasTouch:mobile,colorScheme:'dark',locale:'en-US'});
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type()==='error') errors.push(m.text()); });
  const header = page.locator('header.sticky');
  const drawer = header.locator('[aria-controls=mobile-navigation]');
  const nav = page.locator(mobile ? '#mobile-navigation' : '#desktop-navigation');
  const controls = nav.locator('.ff-nav-primary');
  const [home,image,pdf,exam,guides] = ['/', 'image', 'pdf', 'exam', '/articles'].map(item => controls.nth(primaryItems.indexOf(item)));
  const show = async () => {
    if (mobile && !await nav.isVisible()) await drawer.tap();
    await controls.first().waitFor();
  };
  const layout = async () => [await header.evaluate(el=>el.offsetHeight),
    ...await controls.evaluateAll(items=>items.map(item=>{
      const {x,y,width,height}=item.getBoundingClientRect();
      return [x,y,width,height];
    }))];
  const settle = () => header.evaluate(async el => {
    // Force style resolution before observing transitions in this frame.
    el.getBoundingClientRect();
    await Promise.all(el.getAnimations({subtree:true}).map(a=>a.finished.catch(()=>{})));
  });
  let baseline;
  async function check(path, active, hovered=-1, palette=dark) {
    await show();
    // pushState precedes the React Router commit. Synchronize with the routed DOM.
    await controls.nth(active).and(page.locator('[aria-current=page],[data-active=true]')).waitFor();
    await settle();
    assert.equal(page.url(),origin+path);
    assert.deepEqual(await layout(),baseline,'geometry on '+path);
    const states = await controls.evaluateAll(items => items.map(item=>{
      const css=getComputedStyle(item);
      return {
        active:item.matches('[aria-current=page],[data-active=true]'),
        paint:[css.color,css.backgroundColor], mark:css.boxShadow, transform:css.transform,
        transitions:css.transitionProperty.split(', '),
      };
    }));
    assert.equal(states.length,primaryItems.length);
    for(const [i,state] of states.entries()) {
      const label = name + ' ' + width + ' ' + path + ' item ' + i;
      assert.equal(state.active,i===active,label);
      assert.equal(state.mark.includes(palette.mark),i===active,label);
      assert.equal(state.transform,'none',label);
      assert.ok(state.transitions.every(key=>['color','background-color','border-color','opacity','none'].includes(key)),label);
      assert.deepEqual(state.paint,i===active?palette.active:i===hovered?palette.hover:palette.rest,label);
    }
  }
  try {
    await page.goto(origin+'/image-tools');
    await page.getByRole('button',{name:'Accept All'}).click();
    await page.locator('#theme').click();
    await page.locator('html.dark').waitFor();
    await page.evaluate(()=>document.fonts.ready);
    await show();
    await settle();
    baseline=await layout();
    await check('/image-tools',1);
    await image.hover();
    await check('/image-tools',1);
    if (mobile) {
      for (const trigger of [image,pdf,exam,pdf]) {
        await trigger.tap();
        await check('/image-tools',1);
        await trigger.tap();
        await check('/image-tools',1);
      }
      await pdf.tap();
      await nav.locator('a[href="/pdf-tools"]').tap();
      await page.waitForURL(origin+'/pdf-tools');
      // The URL changes before React commits the route and closes the drawer.
      // The desktop nav stays mounted, so it can signal the commit even on mobile.
      await header.locator('#desktop-navigation [aria-controls=nav-pdf][data-active=true]').waitFor({state:'attached'});
      await nav.waitFor({state:'detached'});
      await check('/pdf-tools',2);
      await nav.screenshot({path:output+'/'+name+'-'+width+'.png'});
      await chooseLanguage(nav.locator('#mobile-language'),'hi');
      await page.locator('html[lang=hi]').waitFor();
      await check('/pdf-tools',2);
    } else {
      await home.hover();
      await check('/image-tools',1,0);
      await nav.screenshot({path:output+'/'+name+'-dark.png'});
      await pdf.click();
      await page.mouse.move(2,5);
      await check('/image-tools',1);
      await pdf.hover();
      const directory = nav.locator('#nav-pdf a[href="/pdf-tools"]');
      await directory.hover();
      await check('/image-tools',1);
      await directory.click();
      await page.waitForURL(origin+'/pdf-tools');
      await image.hover();
      await check('/pdf-tools',2,1);
      await pdf.hover();
      await check('/pdf-tools',2);
      for (const trigger of [image,pdf,exam]) {
        await trigger.dblclick();
        assert.equal(await trigger.getAttribute('aria-expanded'),'false');
      }
      for (const i of [...primaryItems.keys(),3,2,1,0,4,2]) {
        const box=await controls.nth(i).boundingBox();
        await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
        assert.equal(page.url(),origin+'/pdf-tools');
        assert.equal(await pdf.getAttribute('data-active'),'true');
        assert.deepEqual(await layout(),baseline);
      }
      await check('/pdf-tools',2);
      for(const trigger of [image,exam,pdf,image,pdf]) await trigger.click();
      await page.mouse.move(2,5);
      await check('/pdf-tools',2);
      await page.keyboard.press('Escape');
      await image.focus();
      await image.press('ArrowDown');
      await page.waitForFunction(()=>document.activeElement.closest('#nav-image')!==null);
      await page.keyboard.press('Escape');
      assert.ok(await image.evaluate(el=>el===document.activeElement && getComputedStyle(el).outlineStyle==='solid'));
      await check('/pdf-tools',2);
      await guides.dblclick();
      await page.waitForURL(origin+'/articles');
      await home.dblclick();
      await page.waitForURL(origin+'/');
      const length=await page.evaluate(()=>history.length);
      await home.dblclick();
      assert.equal(await page.evaluate(()=>history.length),length);
      await check('/',0);
      await page.goBack();
      await check('/articles',primaryItems.indexOf('/articles'),0);
      await page.goForward();
      await check('/',0);
      await home.hover();
      await check('/',0);
      await page.mouse.move(2,5);
      for (const [path,i] of [['/image-tools/compressor',1],['/merge-pdf',2],['/exam-photo-resizer',3]]) {
        await page.goto(origin+path);
        await page.locator('html.dark').waitFor();
        await check(path,i);
      }
      await page.reload();
      await page.locator('html.dark').waitFor();
      await check('/exam-photo-resizer',3);
      await page.locator('#theme').click();
      await page.locator('html:not(.dark)').waitFor();
      await check('/exam-photo-resizer',3,-1,light);
      await exam.hover();
      await check('/exam-photo-resizer',3,-1,light);
      await page.mouse.move(2,5);
      await chooseLanguage(page.locator('#language'),'hi');
      await page.locator('html[lang=hi]').waitFor();
      await exam.hover();
      await check('/exam-photo-resizer',3,-1,light);
      await pdf.hover();
      await check('/exam-photo-resizer',3,2,light);
      await nav.screenshot({path:output+'/'+name+'-light.png'});
    }
    assert.deepEqual(errors,[]);
    console.log(name,width,'passed');
  } catch(error) {
    console.error(name,width,error);
    process.exitCode=1;
  } finally { await page.close(); }
}

try {
  for (const name of process.argv.length>2 ? process.argv.slice(2) : ['chromium','firefox','webkit']) {
    const browser=await ({chromium,firefox,webkit})[name].launch(name==='chromium' && process.env.QA_CHROME?{channel:'chrome'}:{});
    try { for (const width of [1280,390,768]) await verify(browser,name,width); }
    finally { await browser.close(); }
  }
} finally { await server.close(); }
