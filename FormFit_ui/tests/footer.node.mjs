// Validate prerendered navigation and CSS breakpoints. Browser geometry is
// measured separately in e2e/audit.mjs.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import postcss from 'postcss';
import { loadImage } from '@napi-rs/canvas';

const read = path => readFileSync('dist' + path, 'utf8');
const doc = new JSDOM(read('/index.html')).window.document;
const footer = doc.querySelector('footer');
const css = postcss.parse([...doc.querySelectorAll('link[rel=stylesheet][href^="/"]')]
  .map(node => read(node.getAttribute('href'))).join('\n'));
const logo = footer.querySelector('.ff-footer-brand a');
const image = await loadImage('dist' + logo.querySelector('source').getAttribute('srcset'));
assert.equal(image.width / image.height, 3);
assert.equal(logo.getAttribute('href'), '/');
const targets = [...footer.querySelectorAll('a')].map(a => a.getAttribute('href'));
assert.equal(targets.length, new Set(targets).size);
assert.equal(targets.length, 21);
assert.equal(footer.querySelectorAll('nav').length, 4);
assert.equal(footer.querySelectorAll('.ff-footer-group button[aria-controls]').length, 4);
for (const button of footer.querySelectorAll('.ff-footer-group button[aria-controls]')) {
  assert.ok(doc.getElementById(button.getAttribute('aria-controls')).querySelector('a'));
}

function value(selector, property, width) {
  let result;
  css.walkRules(rule => {
    if (!rule.selectors.includes(selector)) return;
    const media = rule.parent.params || '';
    const min = media.match(/min-width:\s*(\d+)px/);
    if (min && (width >= Number(min[1])) === media.startsWith('not ')) return;
    if (media.includes('width <') && width >= 768) return;
    rule.walkDecls(property, decl => { result = decl.value; });
  });
  return result;
}
const widths = [320,375,390,480,768,1024,1280,1440,1920];
for (const width of widths) {
  const layout = value('.ff-footer-grid','grid-template-columns',width);
  const columns = layout.startsWith('repeat(') ? Number(layout.match(/repeat\((\d+)/)[1]) : layout.match(/minmax/g).length;
  assert.equal(columns,width < 768 ? 1 : width < 1024 ? 2 : 5);
  assert.equal(value('.ff-footer-panel','visibility',width),width < 768 ? 'hidden' : undefined);
  assert.equal(value('.ff-footer-panel[data-expanded=true]','visibility',width),width < 768 ? 'visible' : undefined);
  assert.equal(value('.ff-footer','background',width),'#f1f5f9');
  assert.equal(value('.dark .ff-footer','background',width),'#010409');
  assert.equal(value('.ff-footer','overflow-wrap',width),'anywhere');
}
assert.equal(value('.w-\\[168px\\]','width',320),'168px');
assert.match(value('.ff-footer-panel','transition',320),/240ms|\.24s/);
assert.match(css.toString(),/prefers-reduced-motion:\s*reduce[^}]+transition:\s*none\s*!important/);
console.log('PASS footer navigation, logo, reduced motion and light/dark CSS at ' + widths.join(', '));
