import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import postcss from 'postcss';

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
for (const width of widths) {
  assert.equal(utility('[aria-controls=mobile-navigation]', 'display', width), width < 1024 ? 'inline-flex' : 'none', 'menu at ' + width);
  assert.equal(utility('nav', 'display', width), width < 1024 ? 'none' : 'flex', 'links at ' + width);
  assert.equal(header.querySelectorAll('[aria-controls=tool-finder]').length,1);
  assert.equal(header.querySelectorAll('a[href^="/contact"]').length,0);
  assert.equal(header.querySelectorAll('#desktop-navigation button').length,3);
  for (const select of ['#language','#theme']) {
    assert.equal(utility(select, 'width', width), '100%', select + ' at ' + width);
  }
}
console.log('Navbar utility checks passed at ' + widths.length + ' widths');
