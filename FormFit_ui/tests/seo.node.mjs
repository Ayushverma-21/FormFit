import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { publicPaths, pageMetadata } from '../src/utils/seoPages.js';
import { pageHtml, robots, siteOrigin, sitemap } from '../scripts/seoOutput.mjs';
const site = siteOrigin('https://example.test');
const pages = publicPaths.map(route => pageMetadata(route));
assert.equal(new Set(publicPaths).size, publicPaths.length);
assert.equal(new Set(pages.map(page => page.title)).size, pages.length);
for (const lang of ['en', 'hi']) {
  assert.equal(pageMetadata('/', lang).title, 'FormFit');
  const localized = publicPaths.map(route => pageMetadata(route, lang));
  assert.equal(new Set(localized.map(page => page.title)).size, localized.length, `unique ${lang} titles`);
  assert.ok(localized.every(page => page.title && page.description), `complete ${lang} metadata`);
}
for (const route of ['/image-tools','/pdf-tools','/exam-tools','/editorial-policy']) {
  assert.ok(sitemap(pages, site).includes('https://example.test' + route + '</loc>'));
}
assert.equal(pageMetadata('/photo-resizer').indexable, true);
assert.equal(pageMetadata('/resize-image-to-20kb').indexable, true);
assert.equal(pageMetadata('/merge-pdf').indexable, true);
assert.equal(pageMetadata('/faq').indexable, true);
assert.equal(pageMetadata('/articles').indexable, true);
assert.equal(pageMetadata('/articles/browser-local-file-processing').indexable, true);
assert.equal(pageMetadata('/about').indexable, true);
for (const path of ['/privacy','/cookie-policy','/terms','/disclaimer','/data-retention']) {
  assert.equal(pageMetadata(path).indexable, true);
  assert.ok(sitemap(pages, site).includes('https://example.test' + path + '</loc>'));
}
assert.equal(publicPaths.includes('/admin/privacy'),false);
assert.equal(pageMetadata('/background-remover').indexable, false);
assert.equal(pageMetadata('/to-heic').indexable, false);
assert.equal(pageMetadata('/word-to-pdf').indexable, true);
assert.equal(pageMetadata('/pdf-to-word').indexable, true);
assert.equal(pageMetadata('/admin').indexable, false);
assert.equal(pageMetadata('/contact').indexable, false);
assert.equal(pageMetadata('/articles/not-a-real-guide').indexable, false);
assert.equal(pageMetadata('/').indexable, true);
const template = '<html><head><title>Old</title><meta name="description" content="old"><link rel="canonical" href="old"><meta property="og:title" content="old"></head><body><div id="root"></div><script src="/assets/app.js"></script></body></html>';
const html = pageHtml(template, '<h1>Rendered content</h1>', { ...pageMetadata('/'), title: '<script>alert("x")</script> & test' }, site);
const doc = new JSDOM(html).window.document;
assert.equal(doc.querySelectorAll('title').length, 1);
assert.equal(doc.querySelectorAll('meta[name=description]').length, 1);
assert.equal(doc.querySelectorAll('link[rel=canonical]').length, 1);
assert.equal(doc.querySelectorAll('script').length, 2);
assert.equal(JSON.parse(doc.querySelector('script[type="application/ld+json"]').textContent)['@type'], 'WebSite');
assert.equal(doc.querySelector('link[rel=canonical]').href, 'https://example.test/');
assert.equal(doc.querySelector('#root h1').textContent, 'Rendered content');
assert.equal(doc.title, '<script>alert("x")</script> & test');
const xml = new JSDOM(sitemap(pages, site), { contentType: 'text/xml' }).window.document;
assert.equal(xml.querySelectorAll('url').length, pages.filter(page => page.indexable).length);
assert.equal(xml.querySelector('parsererror'), null);
assert.match(sitemap(pages, site), /photo-resizer/);
assert.match(sitemap(pages, site), /\/faq<\/loc>/);
assert.match(sitemap(pages, site), /\/articles<\/loc>/);
assert.match(sitemap(pages, site), /\/articles\/merge-split-organize-pdf<\/loc>/);
assert.doesNotMatch(sitemap(pages, site), /admin|contact|background-remover|to-heic|ocr-pdf|not-a-real-guide/);
assert.ok(robots(site).includes('Sitemap: https://example.test/sitemap.xml'));
assert.match(robots(site), /Sitemap: https:\/\/example.test\/sitemap.xml/);
const local = siteOrigin();
assert.match(robots(local), /Disallow: \/\n/);
assert.doesNotMatch(sitemap(pages, local), /<url>/);
assert.match(pageHtml(template, '', pageMetadata('/'), local), /noindex,follow/);
for (const value of ['http://example.test', 'https://user:secret@example.test', 'https://example.test/path', 'https://example.test?query=1', 'javascript:alert(1)']) assert.throws(() => siteOrigin(value));
assert.throws(() => pageHtml('<html></html>', '', pageMetadata('/'), site), /root marker/);
console.log('PASS SEO escaping, unique localized route metadata, canonical output, article/FAQ sitemap entries, coming-soon exclusions and local noindex policy');
