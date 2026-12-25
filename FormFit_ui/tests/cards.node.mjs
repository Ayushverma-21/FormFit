// Run after prerendering. These checks cover output contracts, not browser layout.
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { loadImage } from '@napi-rs/canvas';
import postcss from 'postcss';
import { articles } from '../src/features/foundation/content/articlesContent.js';
import { availableTools, foundationTools, fileSizeTools } from '../src/features/foundation/catalog.js';

const read = path => readFileSync('dist' + path, 'utf8');
const page = path => new JSDOM(read(path + '/index.html')).window.document;
const home = page('');
const styles = [...home.querySelectorAll('link[rel=stylesheet][href^="/"]')];
const css = postcss.parse(styles.map(link => read(link.getAttribute('href'))).join('\n'));

function luminance(hex) {
  const digits = hex.length === 4 ? hex.slice(1).replace(/./g, '  const [r, g, b] = hex.slice(1)  const [r, g, b] = hex.slice(1)') : hex.slice(1);
  const [r, g, b] = digits.match(/../g).map(pair => {
    const n = parseInt(pair, 16) / 255;
    return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const tokens = {};
for (const theme of [':root', '.dark']) {
  css.walkRules(theme, rule => rule.walkDecls(/^--ff-/, decl => { tokens[decl.prop] = decl.value; }));
  const card = luminance(tokens['--ff-card']);
  for (const key of ['--ff-heading', '--ff-muted', '--ff-link']) {
    const color = tokens[key].replace(/var\((.+)\)/, (_, name) => tokens[name]);
    const ink = luminance(color);
    assert.ok((Math.max(ink, card) + 0.05) / (Math.min(ink, card) + 0.05) >= 4.5, theme + ' ' + key);
  }
}
css.walkRules(rule => {
  if (rule.selector.includes('.ff-listing:hover')) {
    rule.walkDecls('transform', () => assert.match(rule.parent.params, /prefers-reduced-motion:\s*no-preference/));
  }
});

function columns(selector, width) {
  let count;
  css.walkRules(rule => {
    if (!rule.selectors.includes(selector)) return;
    const min = rule.parent.params?.match(/min-width:\s*(\d+)px/);
    if (min && width < Number(min[1])) return;
    rule.walkDecls('grid-template-columns', decl => {
      count = Number(decl.value.match(/repeat\((\d+),/)[1]);
    });
  });
  return count;
}

for (const width of [320, 360, 375, 390, 414, 480, 640, 768, 1024, 1280, 1440, 1920]) {
  const expected = width < 480 ? 1 : width < 1024 ? 2 : 3;
  assert.equal(columns('.ff-tool-grid', width), width >= 1280 ? 4 : expected, 'tools at ' + width);
  assert.equal(columns('.ff-blog-grid', width), width < 768 ? 1 : width < 1024 ? 2 : 3, 'articles at ' + width);
}

const directory = page('/all-tools');
for (const [doc, count] of [[home, availableTools.filter(tool => !tool.hiddenFromHome && !tool.size).length], [directory, availableTools.length]]) {
  assert.equal(doc.querySelectorAll('#tools .ff-tool-grid .ff-listing').length, 12);
  assert.equal(doc.querySelector('nav[aria-label="Tool pages"] [role=status]').textContent, 'Page 1 of ' + Math.ceil(count / 12));
  assert.match(doc.querySelector('#tools [rel=next]').href, /page=2#tools$/);
}
for (const tool of [...foundationTools, ...fileSizeTools]) {
  assert.ok(existsSync('dist' + (tool.path ?? '/' + tool.slug) + '/index.html'), tool.slug);
}
const index = page('/articles');
assert.equal(index.querySelectorAll('.ff-blog-grid .ff-listing').length, 6);
for (const article of articles) {
  const src = '/guides/' + article.slug + '.svg';
  const img = page('/articles/' + article.slug).querySelector('img[src="' + src + '"]');
  assert.equal(img.getAttribute('loading'), 'eager');
  assert.ok(img.alt);
  const image = await loadImage('dist' + src);
  assert.equal(image.width / image.height, 16 / 9);
  assert.equal(image.width, img.width);
  assert.equal(image.height, img.height);
}

let links = 0;
for (const doc of [home, directory, index, ...articles.map(item => page('/articles/' + item.slug))]) {
  for (const link of doc.querySelectorAll('a.ff-listing')) {
    const href = link.getAttribute('href');
    assert.ok(existsSync('dist' + href + '/index.html'), href);
    assert.ok(link.getAttribute('aria-label').includes(link.querySelector('h2,h3').textContent));
    assert.equal(link.querySelector('a, button, input'), null);
    links++;
  }
}
console.log('PASS compiled card grids at twelve widths, 24 SVGs decoded and ' + links + ' prerendered links checked.');
