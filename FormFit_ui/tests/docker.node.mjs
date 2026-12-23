import assert from 'node:assert/strict';
import { publicPaths } from '../src/utils/seoPages.js';

const host = 'http://127.0.0.1:4310';
for (const path of publicPaths) {
  const response = await fetch(host + path);
  assert.equal(response.status, 200, path);
  assert.equal(response.headers.get('x-frame-options'), 'DENY');
  const html = await response.text();
  assert.equal(new URL(html.match(/rel="canonical" href="([^"]+)"/)[1]).pathname, path);
}
const alias = await fetch(host + '/image-tools/resizer');
assert.equal(alias.status, 200);
assert.match(await alias.text(), /id="root"/);
assert.equal((await fetch(host + '/assets/missing.js')).status, 404);
const notices = await fetch(host + '/third-party-notices.txt');
assert.match(await notices.text(), /FormFit third-party notices/);
console.log('Nginx served', publicPaths.length, 'routes, the SPA fallback and notices');
