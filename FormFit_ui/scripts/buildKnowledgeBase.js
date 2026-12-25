import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { publicPaths, pageMetadata } from '../src/utils/seoPages.js';
import { registry } from '../src/features/foundation/catalog.js';
import { foundationTranslations as copy } from '../src/features/foundation/translations.js';
import { articles } from '../src/features/foundation/content/articlesContent.js';
import { allFaqs } from '../src/features/foundation/content/faqContent.js';
import { aboutCopy } from '../src/features/foundation/content/aboutContent.js';
import { contactCopy } from '../src/features/foundation/content/contactContent.js';
import { legalContent } from '../src/pages/legal/content.js';
import { examCategories } from '../src/data/examCategories.js';

const directory = new URL('../shared/chatbot/', import.meta.url);
const read = async path => readFile(new URL('../src/' + path, import.meta.url), 'utf8');
const presets = JSON.parse(await read('data/examPresets.json'));
const localized = fn => ({ en: fn('en'), hi: fn('hi') });
const pages = Object.fromEntries(publicPaths.map(path => [path, {
  title: localized(lang => pageMetadata(path,lang).title.split(' | FormFit')[0]),
  text: localized(lang => pageMetadata(path,lang).description),
}]));
const chunks = [];
for (const tool of registry) {
  const { slug, category, formats, keywords, status, size } = tool;
  Object.assign(pages[tool.route], { slug, category, formats, keywords, status, size,
    title: localized(lang => size ? copy[lang].sizeToolTitle.replace('{{size}}',size) : copy[lang][slug][0]),
    text: localized(lang => size ? copy[lang].sizeToolDescription.replace('{{size}}',size) : copy[lang][slug][1]),
  });
}
for (const article of articles) {
  const path = '/articles/' + article.slug;
  Object.assign(pages[path], { title: article.title, text: article.excerpt, article: article.category });
  for (const section of article.sections) {
    const paragraphs = [...(section.paragraphs || []), ...(section.bullets || [])];
    for (const p of paragraphs) chunks.push({ path, title: section.heading, text: p });
  }
}
for (const [path, policy] of Object.entries(legalContent)) {
  for (let i = 0; i < policy.en[1].length; i++) {
    chunks.push({ path, title: pages[path].title, text: localized(lang => policy[lang][1][i] || policy.en[1][i]) });
  }
}
pages['/about'].text = localized(lang => aboutCopy[lang].intro);
pages['/contact'].text = localized(lang => contactCopy[lang].reportItems.join(' '));
for (const exam of examCategories) {
  Object.assign(pages[exam.path], { exam: exam.slug, sites: exam.sites, title: exam.name });
}
const verified = presets.filter(p => p.verifiedOn && p.year && examCategories.some(c =>
  p.category === c.slug && Object.values(c.sites).some(site => new URL(site).origin === new URL(p.source).origin)));
const excluded = new Set(['available-tools','background','locked-and-office','exam-presets']);
const faq = Object.fromEntries(allFaqs.filter(f => !excluded.has(f.id)).map(f => [f.id, { title:f.q, text:f.a }]));
// Read numeric constants without importing browser-only engines into the server.
async function limit(file, name) {
  const match = (await read('utils/' + file + '.js')).match(new RegExp('export const ' + name + ' = ([0-9_ *]+);'));
  if (!match) throw Error('Check processing limit ' + name);
  return match[1].replaceAll('_','').split('*').reduce((n,factor) => n * Number(factor),1);
}
const limits = {
  pdfMB: await limit('pdfUtils','MAX_PDF_BYTES') / 1048576, pages: await limit('pdfUtils','MAX_PDF_PAGES'),
  render: await limit('pdfUtils','MAX_PDF_RENDER_PAGES'), docxMB: await limit('docxUtils','MAX_DOCX_BYTES') / 1048576,
  docxPages: await limit('docxUtils','MAX_PDF_TO_DOCX_PAGES'), imageMB: await limit('imageSafety','MAX_IMAGE_BYTES') / 1048576,
  pixels: await limit('imageSafety','MAX_IMAGE_PIXELS') / 1e6,
};
for (const [path, page] of Object.entries(pages)) {
  if (!/^\/[a-z0-9/_-]*$/.test(path) || !page.title.en || !page.title.hi) throw Error('Review route ' + path);
}
await mkdir(directory,{recursive:true});
await writeFile(new URL('knowledge.json',directory), JSON.stringify({ pages, chunks, faq, verified, limits }));
console.log(publicPaths.length, 'public routes,', chunks.length, 'passages,', verified.length, 'verified exam notices');
