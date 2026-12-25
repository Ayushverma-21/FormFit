// Run after the production build.
import assert from 'node:assert/strict';
import { readFileSync, statSync, existsSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { preview } from 'vite';
import { chooseLanguage } from './language.mjs';
import { articles, articleCategories } from '../src/features/foundation/content/articlesContent.js';
import { pageMetadata, publicPaths } from '../src/utils/seoPages.js';
import { sitemap, siteOrigin } from '../scripts/seoOutput.mjs';

const browser = await chromium.launch();
let server;
try {
  server = await preview({ preview: { host:'127.0.0.1', port:4193, strictPort:true } });
  const page = await browser.newPage({ baseURL:'http://127.0.0.1:4193', reducedMotion:'reduce' });
  page.setDefaultTimeout(12000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url()); });
  const cards = page.locator('.ff-blog-grid .ff-listing');
  const language = page.locator('button[aria-haspopup=listbox]:visible').first();
  const search = page.locator('#article-search');
  const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  await page.goto('/articles');
  await page.getByRole('button', {name:'Reject All'}).click();
  for (const [width,columns] of [[320,1],[390,1],[600,1],[768,2],[1024,3],[1366,3]]) {
    await page.setViewportSize({width,height:960});
    const sizes = await cards.evaluateAll(nodes => nodes.map(n => [n.offsetTop,n.offsetHeight]));
    assert.equal(sizes.length,6);
    assert.equal(sizes.filter(([t]) => t === sizes[0][0]).length,columns);
    assert.equal(new Set(sizes.map(([,h])=>h)).size,1);
    assert(await fits());
  }
  for (const theme of ['light','dark']) {
    if (theme === 'dark') await page.locator('#theme').click();
    await page.waitForFunction(d => document.documentElement.classList.contains('dark') === d,theme==='dark');
    await page.waitForTimeout(350);
    assert.equal(await cards.first().evaluate(el=>getComputedStyle(el).backgroundColor),theme==='dark'?'rgb(21, 30, 46)':'rgb(255, 255, 255)');
    await page.screenshot({path:'test-results/articles-'+theme+'.png'});
  }
  await page.emulateMedia({ reducedMotion:'no-preference' });
  const geometry = () => cards.evaluateAll(nodes=>nodes.map(n=>[n.offsetLeft,n.offsetTop,n.offsetHeight]));
  const before = await geometry();
  await cards.first().hover();
  await page.waitForTimeout(350);
  assert.deepEqual(await geometry(),before);
  await page.emulateMedia({ reducedMotion:'reduce' });
  const expectCount = count => page.waitForFunction(n => document.querySelectorAll('.ff-blog-grid .ff-listing').length === n, count);
  for (const item of articleCategories) {
    await page.locator('main [role=group]').getByRole('button',{name:item.title.en,exact:true}).click();
    await expectCount(articles.filter(a=>a.category===item.id).length);
    assert.equal(new URL(page.url()).searchParams.get('category'),item.id);
  }
  await search.fill('unlikelyzz');
  await expectCount(0);
  await page.getByRole('button',{name:'Clear filters'}).click();
  await expectCount(6);
  await search.fill('HEIC');
  await expectCount(1);
  await page.reload();
  assert.equal(await search.inputValue(),'HEIC');
  await chooseLanguage(language,'hi');
  assert.equal(await cards.count(),1);
  await search.fill('हस्ताक्षर');
  await cards.nth(1).waitFor();
  await search.fill('');
  await chooseLanguage(language,'en');
  const found = new Set();
  for(let i=1;i<=4;i++){
    if(i>1) await page.getByRole('link',{name:'Page '+i,exact:true}).click();
    await page.waitForFunction(i => document.querySelector('nav[aria-label="Article pages"] [aria-current]')?.textContent === String(i),i);
    assert.equal(await cards.count(),6);
    for(const link of await cards.all()) {
      found.add(await link.getAttribute('href'));
      await link.scrollIntoViewIfNeeded();
      await link.locator('img').evaluate(el=>el.decode());
    }
  }
  assert.equal(found.size,24);
  await cards.first().focus();
  await page.keyboard.press('Enter');
  await page.locator('main article header h1').waitFor();
  await page.locator('main article nav a').first().click();
  await page.waitForFunction(()=>document.activeElement.id==='section-1');
  await page.getByRole('link',{name:'All articles',exact:true}).click();
  await expectCount(6);
  assert.equal(new URL(page.url()).searchParams.get('page'),'4');
  console.log('Index, themes, keyboard, pagination and filters passed');
  const xml = sitemap(publicPaths.map(path=>pageMetadata(path)),siteOrigin('https://example.test'));
  for(const lang of ['en','hi']) {
    assert.equal(new Set(articles.map(a=>a.excerpt[lang])).size,articles.length);
    assert.equal(new Set(articles.map(a=>a.sections.map(s=>s.paragraphs.map(p=>p[lang]).join(' ')).join(' '))).size,articles.length);
  }
  for(const [i,a] of articles.entries()) {
    const path = '/articles/'+a.slug;
    assert(found.has(path) && xml.includes(path+'</loc>'));
    const html = readFileSync('dist'+path+'/index.html','utf8');
    assert(html.includes('"@type":"Article"') && html.includes('"@type":"BreadcrumbList"') && html.includes('property="og:type" content="article"'));
    const response = await page.goto(path);
    assert(response.ok());
    await page.reload();
    const meta = pageMetadata(path);
    assert.equal(await page.title(),meta.title);
    const data = await page.evaluate(()=>({
      path:new URL(document.querySelector('link[rel=canonical]').href).pathname,
      social:new URL(document.querySelector('meta[property="og:image"]').content).pathname,
      description:document.querySelector('meta[name=description]').content,
      schema:JSON.parse(document.querySelector('main article script[type="application/ld+json"]').textContent),
      links:[...document.querySelectorAll('main a')].map(n=>n.getAttribute('href')),
    }));
    assert.equal(data.path,path);
    assert.equal(data.description,a.excerpt.en);
    assert.equal(data.social,meta.image);
    assert.equal(data.schema.datePublished,a.published);
    assert.equal(data.schema.dateModified,a.updated);
    assert.equal(data.schema.headline,a.title.en);
    assert(statSync('dist'+data.social).size<100000);
    await page.evaluate(async src=>{const img=new Image();img.src=src;await img.decode();if(img.naturalWidth!==960||img.naturalHeight!==540)throw Error(src)},data.social);
    for(const href of data.links.filter(h=>h.startsWith('/'))) assert(existsSync('dist'+href.split('#')[0]+'/index.html'),href);
    for(const tool of a.toolSlugs) assert(data.links.includes('/'+tool));
    assert.equal(await cards.count(),3);
    const hero = page.locator('main article header + div img').first();
    await hero.evaluate(el=>el.decode());
    assert.equal(await hero.getAttribute('alt'),a.alt.en);
    await chooseLanguage(language,'hi');
    await page.getByRole('heading',{level:1,name:a.title.hi,exact:true}).waitFor();
    assert.equal(await page.title(),pageMetadata(path,'hi').title);
    assert.equal(await hero.getAttribute('alt'),a.alt.hi);
    await page.setViewportSize({width:320,height:740});
    assert(await fits(),a.slug);
    await page.setViewportSize({width:1366,height:960});
    await chooseLanguage(language,'en');
    if(i%6===5) console.log(i+1,'guides passed');
  }
  assert.deepEqual(errors,[]);
} finally {
  await browser.close();
  server?.httpServer.close();
}
