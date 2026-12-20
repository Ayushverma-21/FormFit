import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { parse } from 'parse5';
import { publicPaths, pageMetadata } from '../src/utils/seoPages.js';
import { availableTools, categories } from '../src/features/foundation/catalog.js';
const issues = new Set();
const external = new Set();
const scripts = new Set();
const logo = '/formfit-indigo.png';
const smallLogo = '/formfit-indigo-480.webp';
assert.ok(readFileSync('dist' + smallLogo).length < 50000);
assert.deepEqual(readFileSync('dist' + smallLogo),readFileSync('public' + smallLogo));
assert.deepEqual(readFileSync('dist' + logo), readFileSync('public' + logo));
assert.equal(JSON.parse(readFileSync('dist/manifest.webmanifest', 'utf8')).icons[0].src, logo);
let links=0;
for (const route of publicPaths) {
  const doc=parse(readFileSync('dist'+route+'/index.html','utf8'));
  const meta=pageMetadata(route);
  const list=[];
  function visit(node) {
    if(node.tagName) list.push([node.tagName,Object.fromEntries(node.attrs.map(a=>[a.name,a.value])),node]);
    node.childNodes?.forEach(visit);
  }
  visit(doc);
  const check=(condition,reason)=>{if(!condition)issues.add(route+' '+reason);};
  const tags = name=>list.filter(([tag])=>tag===name);
  check(tags('link').some(([,a])=>a.rel==='icon' && a.href===logo), 'browser icon');
  for (const region of ['header', 'footer']) {
    check(tags('img').some(([,a,node])=>{
      if (a.src !== logo || a.width !== '2172' || a.height !== '724') return false;
      let home = false;
      for (let parent=node.parentNode; parent; parent=parent.parentNode) {
        if (parent.tagName==='a') home = parent.attrs.some(attr=>attr.name==='href' && attr.value==='/');
        if (parent.tagName===region) return home;
      }
      return false;
    }), region + ' logo home link');
  }
  const content = name=>tags('meta').find(([,a])=>a.name===name || a.property===name)?.[1].content;
  const canonical=tags('link').find(([,a])=>a.rel==='canonical')?.[1].href;
  check(tags('h1').length===1,'heading');
  check(tags('button').filter(([,a])=>a['aria-controls']==='mobile-navigation').length===1,'one menu toggle');
  check(tags('nav').filter(([,a])=>a.id==='desktop-navigation').length===1,'one desktop navigation');
  check(tags('source').filter(([,a])=>a.srcset===smallLogo).length===2,'optimized logos');
  const tool = availableTools.find(item => item.route === route);
  if (tool || categories.some(category => route === '/' + category + '-tools')) {
    const breadcrumbs = tags('script').filter(([,a])=>a.type==='application/ld+json')
      .map(([, ,node])=>JSON.parse(node.childNodes[0].value)).filter(data=>data['@type']==='BreadcrumbList');
    check(breadcrumbs.length===1 && breadcrumbs[0].itemListElement.length===3,'breadcrumb data');
    if (tool) {
      check(tags('input').some(([,a])=>a.type==='file'),'file picker');
      const headings = tags('h2').map(([, ,node])=>node.childNodes[0]?.value || '').join(' ');
      for (const label of ['how to','frequently asked','related']) check(headings.toLowerCase().includes(label),label);
    }
  }
  check(tags('title')[0]?.[2].childNodes[0]?.value===meta.title && content('og:title')===meta.title,'title');
  check(content('description')===meta.description && content('og:description')===meta.description,'description');
  check(canonical && new URL(canonical).pathname===route && content('og:url')===canonical,'canonical');
  if(!meta.indexable) check(content('robots')?.includes('noindex'),'robots');
  for (const [,a] of tags('script')) if(a.src) {
    check(a.src.startsWith('/assets/'),'third-party script');
    scripts.add(a.src);
  }
  for(const [,a] of tags('img')) {
    check('alt' in a,'missing alt');
    if(a.src?.startsWith('/')) check(existsSync('dist'+a.src),'missing '+a.src);
  }
  for(const [,a] of tags('a')) {
    if(!a.href) continue;
    const url=new URL(a.href,canonical);
    if(url.origin!==new URL(canonical).origin){external.add(url.protocol+'//'+url.hostname);continue;}
    links++;
    check(publicPaths.includes(url.pathname) || (url.pathname==='/sitemap.xml' && existsSync('dist/sitemap.xml')),'broken '+url.pathname);
  }
}
for (const src of scripts) console.log(src,statSync('dist'+src).size,'entry bytes');
console.log(publicPaths.length,'pages,', links, 'local links, external protocols/hosts', [...external]);
console.log('Issues:',issues.size,[...issues].slice(0,28));
assert.equal(issues.size,0);
