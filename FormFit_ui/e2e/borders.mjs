// npm run build, then node e2e/borders.mjs before (or after)
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { preview } from 'vite';
import { chromium } from 'playwright-core';
import { publicPaths } from '../src/utils/seoPages.js';

const before = process.argv[2] === 'before';
const root = 'test-results/borders/';
const dir = root + (before ? 'before/' : 'after/');
mkdirSync(dir, {recursive:true});
const samples = ['/', '/photo-resizer', '/merge-pdf', '/articles', '/exam-tools', '/faq', '/contact'];
const widths = [320,390,768,1024,1440,1920];
const routes = before ? samples : [...new Set([...samples,...publicPaths])];
const server = await preview({preview:{host:'127.0.0.1',port:4198,strictPort:true}});
const browser = await chromium.launch();
const page = await browser.newPage({ baseURL:'http://127.0.0.1:4198', reducedMotion:'reduce' });
const errors = [];
const issues = new Map();
const measurements = {};
page.on('pageerror',e=>errors.push(e.message));
page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
function inspect() {
  const failures = [];
  const rgb = value => value.match(/[\d.]+/g)?.map(Number);
  const lum = color => color.slice(0,3).reduce((total,n,i)=>{
    const c=n/255;
    return total+[.2126,.7152,.0722][i]*(c<=.04045 ? c/12.92 : ((c+.055)/1.055)**2.4);
  },0);
  function check(node,kind,color,bg,min) {
    const a=lum(color), b=lum(bg);
    const ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
    if(ratio<min)failures.push([kind,node.tagName,node.className.toString().slice(0,100),color.join(),bg.join(),ratio.toFixed(2)]);
  }
  function surface(node) {
    const style = getComputedStyle(node);
    if(style.backgroundImage!=='none')return null;
    const bg=rgb(style.backgroundColor);
    if(bg.length===3 || bg[3]===1)return bg;
    if(!node.parentElement)return null;
    const under=surface(node.parentElement);
    return under && under.map((value,i)=>value*(1-bg[3])+bg[i]*bg[3]);
  }
  for(const el of document.querySelectorAll('body *:not(svg *)')) {
    if(el.offsetWidth<2 || !el.offsetHeight || el.matches('svg,script,:disabled,[aria-disabled=true]'))continue;
    const s=getComputedStyle(el);
    if(s.visibility!=='visible'||s.opacity==='0')continue;
    const field=el.matches('input,select,textarea,button,.ff-btn-secondary,.border-dashed,.ff-language,a.border:not(.group)');
    const panel=el.matches('.ff-card,.ff-listing,.ff-navbar,.ff-footer-bottom');
    const text=[...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());
    if(!field&&!text&&!panel)continue;
    const bg=surface(el);
    if(!bg)continue;
    if(panel) {
      const side=el.matches('.ff-footer-bottom')?'borderTop':'borderBottom';
      const edge=rgb(s[side+'Color']);
      if(parseFloat(s[side+'Width'])>0 && edge.length===3)check(el,'panel',edge,bg,2);
    }
    if(el.matches('input[placeholder],textarea[placeholder]')) {
      check(el,'placeholder',rgb(getComputedStyle(el,'::placeholder').color),bg,4.5);
    }
    if(el.matches('.ff-btn-primary,.bg-ff-button') && el.parentElement) {
      const outer=surface(el.parentElement);
      if(outer)check(el,'fill',bg,outer,3);
    }
    if(text)check(el,'text',rgb(s.color),bg,parseFloat(s.fontSize)>=24 || (parseFloat(s.fontSize)>=18.67 && +s.fontWeight>=700)?3:4.5);
    if(field && parseFloat(s.borderBottomWidth)>0 && !el.classList.contains('ff-btn-primary')) {
      const edge=rgb(s.borderBottomColor);
      const outer=surface(el.parentElement);
      if(outer && edge.length===3) {
        check(el,'outside',edge,outer,3);
        if(!el.matches('[aria-pressed=true],[aria-current=page],.bg-ff-button')) check(el,'inside',edge,bg,3);
      }
    }
  }
  return { failures, overflow:document.documentElement.scrollWidth>innerWidth,
    layout:[...document.querySelectorAll('header.sticky,.ff-card,.ff-listing,.ff-input,.ff-btn-secondary,.border-dashed,footer.ff-footer')].map(el=>[el.offsetWidth,el.offsetHeight]) };
}
try {
  await page.goto('/');
  await page.getByRole('button',{name:'Reject All'}).click();
  for(const path of routes){
    await page.goto(path);
    await page.locator('main h1').first().waitFor({timeout:8000});
    await page.evaluate(()=>document.fonts.ready);
    for(const width of widths) {
      await page.setViewportSize({width,height:900});
      for(const theme of ['light','dark']) {
        await page.evaluate(dark=>{
          document.documentElement.classList.toggle('dark',dark);
          document.documentElement.style.colorScheme=dark?'dark':'light';
        },theme==='dark');
        const key=(path.slice(1)||'home').replaceAll('/','_')+'-'+width+'-'+theme;
        const result=await page.evaluate(inspect);
        if(result.overflow)errors.push(key+' overflow');
        for(const issue of result.failures)if(!issues.has(JSON.stringify(issue)))issues.set(JSON.stringify(issue),key);
        measurements[key]=result.layout;
        if(samples.includes(path)){
          await page.screenshot({path:dir+key+'.png'});
          if(width===1440 && path==='/')await page.locator('footer.ff-footer').screenshot({path:dir+'footer-'+theme+'.png'});
        }
      }
    }
    if(samples.includes(path))console.log(path,issues.size,errors.length);
  }
  writeFileSync(dir+'layout.json',JSON.stringify(measurements));
  writeFileSync(dir+'issues.json',JSON.stringify([...issues].map(([issue,key])=>[key,...JSON.parse(issue)]),null,2));
  console.log(Object.keys(measurements).length,'views,',issues.size,'distinct contrast findings',errors.slice(0,10));
  if(!before && existsSync(root+'before/layout.json')){
    const baseline=JSON.parse(readFileSync(root+'before/layout.json'));
    const changes=Object.keys(baseline).filter(k=>JSON.stringify(baseline[k])!==JSON.stringify(measurements[k]));
    console.log('Changed baseline layouts',changes);
    assert.deepEqual(changes,[]);
  }
  if(!before) {
    assert.deepEqual(errors,[]);
    assert.equal(issues.size,0);
  }
} finally {
  await browser.close();
  server.httpServer.close();
}
