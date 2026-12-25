import { readFile, writeFile, mkdir, cp } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadEnv } from 'vite';
import { pageMetadata, publicPaths } from '../src/utils/seoPages.js';
import { pageHtml, robots, siteOrigin, sitemap } from './seoOutput.mjs';

const root = process.cwd();
const env = { ...loadEnv('production', root, 'VITE_'), ...process.env };
const site = siteOrigin(env.VITE_SITE_URL);
const output = path.resolve(root, 'dist');
await cp(path.resolve(root, 'src/assets/exams'), path.join(output, 'exams'), { recursive: true });
const template = await readFile(path.join(output, 'index.html'), 'utf8');
const { render } = await import(pathToFileURL(path.resolve(root, 'dist-ssr/entry-server.js')).href);
const pages = publicPaths.map(route => pageMetadata(route));
for (const meta of pages) {
  const directory = path.resolve(output, '.' + meta.path);
  if (directory !== output && !directory.startsWith(output + path.sep)) throw new Error('Unsafe prerender path.');
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, 'index.html'), pageHtml(template, await render(meta.path), meta, site));
}
await writeFile(path.join(output, 'sitemap.xml'), sitemap(pages, site));
await writeFile(path.join(output, 'robots.txt'), robots(site));
await import('./notices.mjs');
console.log(`Prerendered ${pages.length} release routes. ${site.local ? 'Local origin: indexing disabled.' : 'Only reviewed indexable routes are in the sitemap.'}`);
