import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import postcss from 'postcss';
import { categories } from '../src/features/foundation/catalog.js';

const doc = new JSDOM(readFileSync('dist/index.html', 'utf8')).window.document;
const styles = [...doc.querySelectorAll('link[rel=stylesheet][href^="/"]')];
const css = postcss.parse(styles.map(link => readFileSync('dist' + link.href, 'utf8')).join('\n'));
const header = doc.querySelector('header.sticky');
const widths = [320,360,375,390,414,480,640,768,1023,1024,1151,1152,1223,1279,1280,1440,1920];

// Check the compiled Tailwind utilities, including nested max-width variants.
function utility(selector, property, width) {
  const element = header.querySelector(selector);
  let value;
  css.walkRules(rule => {
    if (!rule.selector.startsWith('.') || !element.classList.contains(rule.selector.slice(1).replaceAll('\\', ''))) return;
    for (let parent = rule.parent; parent; parent = parent.parent) {
      if (parent.name !== 'media') continue;
      const min = parent.params.match(/min-width:\s*(\d+)px/);
      if (min && (width >= Number(min[1])) === parent.params.startsWith('not all')) return;
    }
    rule.walkDecls(property, decl => { value = decl.value; });
  });
  return value;
}
assert.deepEqual(
  Array.from(header.querySelectorAll('#desktop-navigation button'), button => button.getAttribute('aria-controls')),
  categories.map(category => 'nav-' + category)
);
for (const width of widths) {
  assert.equal(utility('[aria-controls=mobile-navigation]', 'display', width), width < 1280 ? 'inline-flex' : 'none', 'menu at ' + width);
  assert.equal(utility('nav', 'display', width), width < 1280 ? 'none' : 'flex', 'links at ' + width);
  assert.equal(header.querySelectorAll('[aria-controls=tool-finder]').length,1);
  assert.equal(header.querySelectorAll('a[href^="/contact"]').length,0);
  assert.equal(header.querySelector('#language').getAttribute('role'), 'combobox');
  assert.ok(header.querySelector('#language').classList.contains('ff-nav-icon'));
  assert.ok(header.querySelector('button#theme.ff-nav-icon'));
}
let routeHighlight = false;
css.walkRules(rule => {
  const selector = rule.selector || '';
  if (!selector.includes('.ff-nav-link')) return;
  assert.doesNotMatch(selector, /data-panel-open|data-section-open/, 'open menus cannot override route styling');
  if (!selector.includes('.ff-nav-primary') || !selector.includes('data-active')) return;
  assert.ok(selector.includes('aria-current'), 'links and category buttons share the route style');
  rule.walkDecls('box-shadow', decl => {
    assert.doesNotMatch(selector.split('.ff-nav-icon')[0], /aria-expanded|:hover/, 'only the active route gets the primary highlight');
    routeHighlight = decl.value.includes('--ff-nav-indicator');
  });
});
assert.ok(routeHighlight, 'compiled CSS highlights the current page or category');
let navHoverRules = 0;
css.walkRules(rule => {
  const selector = rule.selector || '';
  if (!selector.includes(':hover') || !/\.ff-nav-(?:link|icon)\b/.test(selector)) return;
  const media = [];
  for (let parent = rule.parent; parent; parent = parent.parent) {
    if (parent.name === 'media') media.push(parent.params.replace(/\s+/g, ' '));
  }
  assert.ok(media.some(params => /hover:\s*hover/.test(params) && /pointer:\s*fine/.test(params)),
    'navbar hover only applies to fine hover-capable pointers: ' + selector);
  if (selector.includes('.ff-nav-primary:hover')) {
    assert.ok(selector.includes(':not(') && selector.includes('[aria-current=page]') && selector.includes('[data-active=true]'),
      'selected primary route is excluded from hover: ' + selector);
  }
  navHoverRules += 1;
});
assert.ok(navHoverRules >= 3, 'compiled CSS includes guarded navbar hover rules');
const fixedSlots = new Map();
css.walkRules(rule => {
  for (const selector of rule.selectors) {
    if (!selector.startsWith('#desktop-navigation')) continue;
    const normalized = selector.replace(/\s+/g, '').replace(/["']/g, '');
    rule.walkDecls(decl => {
      assert.notEqual(decl.prop, 'min-width', 'desktop slots must not grow with fallback font metrics: ' + normalized);
      if (decl.prop === 'width') fixedSlots.set(normalized, decl.value);
    });
  }
});
assert.equal(fixedSlots.get('#desktop-navigation>.ff-nav-link'), '5rem', 'Home slot width');
assert.equal(fixedSlots.get('#desktop-navigation>.ff-nav-link:last-child'), '5.25rem', 'Get App slot width');
assert.equal(fixedSlots.get('#desktop-navigation>div>button'), '9rem', 'Image and Exam slot width');
assert.equal(fixedSlots.get('#desktop-navigation>div>button[aria-controls=nav-pdf]'), '8rem', 'PDF slot width');
console.log('Navbar utility checks passed at ' + widths.length + ' widths');
