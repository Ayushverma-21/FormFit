import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { PDFDocument } from 'pdf-lib';
import { preview } from 'vite';

const server = await preview({preview:{host:'127.0.0.1',port:4199,strictPort:true}});
const browser = await chromium.launch();
const pdf = await PDFDocument.create();
pdf.addPage([200,200]).drawText('FormFit');
const buffer = Buffer.from(await pdf.save());

const style = (el, prop) => el.evaluate((node,key)=>getComputedStyle(node)[key],prop);
const size = el => el.evaluate(n=>[n.offsetWidth,n.offsetHeight,getComputedStyle(n).borderBottomWidth]);
try {
  for(const theme of ['light','dark']) {
    const page=await browser.newPage({baseURL:'http://127.0.0.1:4199',colorScheme:theme});
    page.setDefaultTimeout(8000);
    const accent=theme==='light'?'rgb(13, 148, 136)':'rgb(45, 212, 191)';
    const edge='rgb(100, 116, 139)';
    const error=theme==='light'?'rgb(220, 38, 38)':'rgb(248, 81, 73)';
    async function visit(path) {
      await page.goto(path);
      if (theme === 'dark') {
        await page.locator('#theme').click();
        await page.locator('html.dark').waitFor();
        await page.mouse.move(1, 1);
        await page.waitForTimeout(320);
        assert.equal(await style(page.locator('#theme'), 'borderColor'), accent);
        await page.locator('#theme').blur();
      }
      await page.waitForTimeout(300);
    }
    await page.goto('/');
    const reject=page.getByRole('button',{name:'Reject All'});
    await reject.waitFor();
    await page.waitForTimeout(320);
    assert.equal(await style(reject,'borderColor'),edge);
    await page.getByRole('button',{name:'Customize Preferences'}).click();
    await page.locator('dialog[open]').waitFor();
    await page.keyboard.press('Escape');
    await reject.click();
    await visit('/');
    for (const selector of ['#theme', '#footer-theme']) {
      const button = page.locator(selector);
      assert.equal(await style(button, 'borderWidth'), '1px');
      assert.equal(await style(button, 'borderColor'), edge);
    }
    const input=page.locator('#hero-search');
    const initial=await size(input);
    await input.hover();
    await page.waitForTimeout(320);
    assert.equal(await style(input,'borderColor'),accent);
    await page.mouse.move(1,1);
    await page.waitForTimeout(320);
    assert.equal(await style(input,'borderColor'),edge);
    await input.focus();
    await page.waitForTimeout(320);
    assert.equal(await style(input,'outlineColor'),accent);
    assert.deepEqual(await size(input),initial);
    await page.keyboard.press('Tab');
    assert.equal(await style(page.locator(':focus'),'outlineWidth'),'2px');
    await visit('/faq');
    const filters=page.locator('main [role=group] button');
    const bounds=()=>filters.evaluateAll(nodes=>nodes.map(n=>{
      const rect=n.getBoundingClientRect(), group=n.parentElement.getBoundingClientRect();
      return [Math.round(rect.top-group.top),Math.round(rect.left-group.left),n.offsetWidth,n.offsetHeight];
    }));
    // Compare within the same GSAP hover state to isolate selection geometry.
    await filters.nth(1).hover();
    await page.waitForTimeout(1500);
    const base=await bounds();
    await filters.nth(1).click();
    await page.waitForTimeout(320);
    assert.deepEqual(await bounds(),base);
    await filters.first().dblclick();
    await page.waitForTimeout(320);
    assert.deepEqual(await bounds(),base);
    const summary=page.locator('main details summary').first();
    await summary.press('Enter');
    assert.equal(await summary.evaluate(n=>n.parentElement.open),true);
    await visit('/contact');
    const email=page.locator('main input[type=email]').first();
    await email.fill('invalid');
    await email.press('Tab');
    await page.waitForTimeout(320);
    assert.equal(await style(email,'borderBottomColor'),error);
    assert.equal(await style(email,'borderBottomStyle'),'dashed');
    await visit('/photo-resizer');
    const zone=page.locator('main .border-dashed').first();
    await zone.waitFor();
    const original=await size(zone);
    assert.equal(await style(zone,'borderStyle'),'dashed');
    await zone.dispatchEvent('dragover');
    await page.waitForTimeout(320);
    assert.equal(await style(zone,'borderColor'),accent);
    await zone.dispatchEvent('dragleave');
    assert.deepEqual(await size(zone),original);
    await page.locator('main input[type=file]').first().setInputFiles('public/formfit-indigo.png');
    await page.locator('main .ff-input:visible').first().waitFor();
    await visit('/organize-pdf');
    const picker=page.locator('main input[type=file]').first();
    await page.keyboard.press('Tab');
    await picker.focus();
    const target=page.locator('main label.border-dashed');
    assert.equal(await style(target,'outlineWidth'),'2px');
    await picker.setInputFiles({name:'example.pdf',mimeType:'application/pdf',buffer});
    await page.locator('canvas.ff-preview:visible').waitFor();
    assert.equal(await style(page.locator('canvas.ff-preview'),'outlineWidth'),'1px');
    await page.close();
    console.log(theme,'passed');
  }
} finally {
  await browser.close();
  server.httpServer.close();
}
