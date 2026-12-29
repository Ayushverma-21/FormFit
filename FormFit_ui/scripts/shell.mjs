import { readFile, writeFile } from 'node:fs/promises';
const html = await readFile('dist/index.html', 'utf8');
const files = [
  '/',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/icon-192.png',
  ...Array.from(html.matchAll(/(?:src|href)="(\/assets\/[^"]+\.(?:js|css))"/g), (m) => m[1]),
];
const worker = await readFile('scripts/service-worker.js', 'utf8');
await writeFile(
  'dist/sw.js',
  'const shell=' + JSON.stringify(files) + ', version="formfit-' + Date.now() + '"\n' + worker,
);
