import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { publicPaths } from '../src/utils/seoPages.js';

const read = path => readFileSync(path, 'utf8');
const config = JSON.parse(read('vercel.json'));
assert.equal(config.outputDirectory, 'dist');
assert.equal(config.rewrites.at(-1).destination, '/index.html');
for (const path of publicPaths) {
  const html = read('dist' + path + '/index.html');
  assert.match(html, /rel="canonical"/);
  assert.match(html, /property="og:url"/);
}
for (const file of readdirSync('dist/assets').filter(name => name.endsWith('.js'))) {
  assert.doesNotMatch(read('dist/assets/' + file), /\/api\/v1\b|127\.0\.0\.1:8000|formfit-api/, file);
}
assert.doesNotMatch(read('dist/index.html'), /modulepreload[^>]*(?:pdf|heic|onnx)/i);
console.log('Static route, metadata and backend reference checks passed');
