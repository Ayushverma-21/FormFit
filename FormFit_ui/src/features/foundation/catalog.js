import { additions } from '../../studio/tools.js';
import { studioTools } from './studioCatalog.js';

import { foundationTranslations as copy } from './translations.js';

const sizes = [10, 20, 30, 50, 100, 200, 500, 1024].map(kb => ({
  slug: `resize-image-to-${kb === 1024 ? '1mb' : `${kb}kb`}`,
  kb, size: kb === 1024 ? '1 MB' : `${kb} KB`,
  icon: 'Minimize2', category: 'image',
}));

// `status: 'coming-soon'` entries stay honest placeholder routes (no fake
// processing). Everything else is wired to a working browser-local page in
// FoundationRoutes. `hiddenFromHome` keeps the homepage grid focused while
// the standalone directory (/all-tools) still lists every tool.
const basic = ['JPG', 'PNG', 'WebP'];
const extended = [...basic, 'GIF', 'AVIF', 'HEIC', 'HEIF'];
const entries = [
  { slug: 'photo-resizer', footerRank: 2, icon: 'Image', category: 'image', subcategory: 'resize', menuRank: 0, keywords: 'resize photo image resizer pixels cm inch dpi percentage' },
  { slug: 'signature-resizer', icon: 'PenTool', category: 'exam', subcategory: 'application', menuRank: 1, keywords: 'ssc upsc railway banking sign' },
  { slug: 'image-compressor', footerRank: 0, icon: 'Minimize2', category: 'image', subcategory: 'compression', menuRank: 0, keywords: 'compress image reduce photo size' },
  { slug: 'compress-image-to-kb', footerRank: 1, formats: extended, icon: 'Gauge', category: 'image', subcategory: 'compression', menuRank: 1, keywords: 'exact kb photo size reduce' },
  { slug: 'bulk-image-compressor', formats: extended, icon: 'Layers', category: 'image', subcategory: 'compression', menuRank: 2, keywords: 'batch zip' },
  ...studioTools.map(({ slug, icon }) => ({ slug, icon, category: 'image',
    formats: slug === 'svg-converter' ? ['SVG'] : slug === 'png-to-svg' ? ['PNG'] : basic })),
  { slug: 'passport-photo-maker', footerRank: 4, icon: 'ContactRound', category: 'exam', subcategory: 'application', menuRank: 0 },
  { slug: 'passport-photo-print-sheet', icon: 'ContactRound', category: 'exam', hiddenFromHome: true, subcategory: 'application', menuRank: 3, keywords: 'a4 a5 4x6' },
  { slug: 'image-cropper', icon: 'Crop', category: 'image', subcategory: 'resize', menuRank: 1 },
  { slug: 'social-media-image-resizer', formats: extended, icon: 'Share2', category: 'image', subcategory: 'resize', menuRank: 2 },
  { slug: 'rotate-and-flip-image', icon: 'RotateCw', category: 'image', subcategory: 'editing', menuRank: 0 },
  { slug: 'image-rotator', icon: 'RotateCw', category: 'image', hiddenFromHome: true },
  { slug: 'image-flipper', icon: 'FlipHorizontal2', category: 'image', hiddenFromHome: true },
  { slug: 'photo-adjuster', formats: extended, icon: 'SlidersHorizontal', category: 'image', subcategory: 'editing', menuRank: 1 },
  { slug: 'image-watermark', formats: extended, icon: 'Stamp', category: 'image', subcategory: 'editing', menuRank: 2 },
  { slug: 'universal-image-converter', formats: extended, icon: 'ArrowRightLeft', category: 'image', subcategory: 'conversion', menuRank: 4 },
  { slug: 'heic-converter', formats: ['HEIC', 'HEIF'], icon: 'Camera', category: 'image', subcategory: 'conversion', menuRank: 5 },
  { slug: 'jpg-to-png', formats: ['JPG'], icon: 'RefreshCw', category: 'image', hiddenFromHome: true, subcategory: 'conversion', menuRank: 0 },
  { slug: 'png-to-jpg', formats: ['PNG'], icon: 'RefreshCw', category: 'image', hiddenFromHome: true, subcategory: 'conversion', menuRank: 1 },
  { slug: 'webp-to-jpg', formats: ['WebP'], icon: 'RefreshCw', category: 'image', hiddenFromHome: true, subcategory: 'conversion', menuRank: 2 },
  { slug: 'jpg-to-webp', formats: ['JPG'], icon: 'RefreshCw', category: 'image', hiddenFromHome: true, subcategory: 'conversion', menuRank: 3 },
  { slug: 'png-to-webp', formats: ['PNG'], icon: 'RefreshCw', category: 'image', hiddenFromHome: true },
  { slug: 'exam-photo-signature', formats: extended, icon: 'GraduationCap', category: 'exam', subcategory: 'application', menuRank: 2, keywords: 'ssc upsc railway banking rrb bank photo signature' },

  { slug: 'pdf-compressor', icon: 'FileDown', category: 'pdf', subcategory: 'optimization', menuRank: 0 },
  { slug: 'jpg-to-pdf', formats: ['JPG', 'PNG'], icon: 'Files', category: 'pdf', subcategory: 'conversion', menuRank: 0, keywords: 'images to pdf jpeg' },
  { slug: 'merge-pdf', footerRank: 3, icon: 'Merge', category: 'pdf', subcategory: 'organize', menuRank: 0 },
  { slug: 'split-pdf', icon: 'Scissors', category: 'pdf', subcategory: 'organize', menuRank: 1 },
  { slug: 'organize-pdf', icon: 'ArrowUpDown', category: 'pdf', subcategory: 'organize', menuRank: 3, keywords: 'reorder pages' },
  { slug: 'remove-pdf-pages', icon: 'FileMinus', category: 'pdf' },
  { slug: 'rotate-pdf', icon: 'RotateCw', category: 'pdf', subcategory: 'organize', menuRank: 2 },
  { slug: 'pdf-to-jpg', icon: 'ImageDown', category: 'pdf', subcategory: 'conversion', menuRank: 1, keywords: 'pdf to image jpeg' },
  { slug: 'pdf-to-png', icon: 'ImageDown', category: 'pdf' },
  { slug: 'png-to-pdf', formats: ['JPG', 'PNG'], icon: 'Files', category: 'pdf', hiddenFromHome: true },
  { slug: 'pdf-to-gif', icon: 'ImageDown', category: 'pdf', hiddenFromHome: true },
  { slug: 'add-page-numbers', icon: 'ListOrdered', category: 'pdf' },
  { slug: 'pdf-watermark', icon: 'Stamp', category: 'pdf' },
  { slug: 'pdf-page-counter', icon: 'Hash', category: 'pdf', hiddenFromHome: true },
  { slug: 'extract-pdf-pages', icon: 'FileOutput', category: 'pdf', hiddenFromHome: true },
  ...['ai-image-enhancer', 'generative-fill', 'ai-image-editor', 'ai-image-generator'].map(slug => ({
    slug, icon: 'Image', category: 'image', status: 'coming-soon', hiddenFromHome: true,
  })),
  { slug: 'to-heic', icon: 'Camera', category: 'image', status: 'coming-soon' },
  // Browser-local DOCX <-> PDF converters using JSZip, pdf-lib and pdfjs-dist.
  { slug: 'word-to-pdf', formats: ['DOCX'], icon: 'FileText', category: 'pdf' },
  { slug: 'pdf-to-word', icon: 'FileText', category: 'pdf' },
  // Office, OCR and advanced PDF tools kept Coming Soon until a local engine is bundled.
  { slug: 'excel-to-pdf', icon: 'FileText', category: 'pdf', status: 'coming-soon', hiddenFromHome: true },
  { slug: 'powerpoint-to-pdf', icon: 'FileText', category: 'pdf', status: 'coming-soon', hiddenFromHome: true },
  { slug: 'repair-pdf', icon: 'Wrench', category: 'pdf', status: 'coming-soon', hiddenFromHome: true },
  { slug: 'protect-pdf', icon: 'Lock', category: 'pdf', status: 'coming-soon', hiddenFromHome: true },
  { slug: 'unlock-pdf', icon: 'LockOpen', category: 'pdf', status: 'coming-soon', hiddenFromHome: true },
];

export const categories = ['image', 'pdf', 'exam','ai','video'];
export const groups = {
  compression: ['Compression', 'कंप्रेशन'],
  resize: ['Resize & crop', 'रीसाइज़ और क्रॉप'],
  organize: ['Organize', 'पेज व्यवस्थित करें'],
  conversion: ['Conversion', 'फ़ॉर्मेट बदलें'],
  editing: ['Editing', 'संपादन'],
  optimization: ['Optimization', 'आकार घटाएँ'],
  application: ['Application photos', 'आवेदन की फ़ोटो'],
  sizes: ['File size shortcuts', 'फ़ाइल आकार'],
};
function register(tool) {
  const { slug, size, status = 'available' } = tool;
  const { category, menuRank = null } = tool;
  const subcategory = tool.subcategory || (size ? 'sizes' : /resizer|enlarger/.test(slug) ? 'resize'
    : /-to-|converter/.test(slug) ? 'conversion' : category === 'pdf' ? 'organize' : 'editing');
  const [name, description] = size ? [copy.en.sizeToolTitle, copy.en.sizeToolDescription].map(s => s.replace('{{size}}', size)) : copy.en[slug];
  return { ...tool, id: slug, route: '/' + slug, name, description, category, subcategory, status,
    keywords: size ? size + ' photo image compress resize' : tool.keywords || slug.replaceAll('-', ' '),
    popular: menuRank !== null && menuRank < 2, menuRank,
    formats: status === 'available' ? (tool.formats || (category === 'pdf' ? ['PDF'] : basic)) : [] };
}
export const foundationTools = [...entries,...additions].map(register);
export const fileSizeTools = sizes.map(register);
export const registry = [...foundationTools, ...fileSizeTools];
export const availableTools = registry.filter(t => t.status === 'available');
for(const t of registry){
  t.translations=Object.fromEntries(['en','hi'].map(lang=>{
    const [name,description]=t.size?[copy[lang].sizeToolTitle,copy[lang].sizeToolDescription].map(line=>line.replace('{{size}}',t.size)):copy[lang][t.slug]
    return [lang,{name,description}]
  }))
  t.seo={title:t.name+' | FormFit',description:t.description,canonicalPath:t.route,indexable:t.status==='available'}

  t.method=({'ai-upscaler':'TensorFlow.js RDN','background-remover':'MODNet ONNX','ocr-pdf':'Tesseract.js','image-to-text':'Tesseract.js','pdf-text':'PDF.js','sign-pdf':'pdf-lib','document-scanner':'Mobile camera, OpenCV.js, Canvas + pdf-lib'})[t.slug] || t.engine || (t.status==='available'?'Browser local':'Unavailable')
  t.related=t.engine==='scan'?['ocr-pdf','organize-pdf','jpg-to-pdf']:availableTools.filter(a=>a!==t&&a.category===t.category).slice(0,3).map(a=>a.slug)
  if(['ocr-pdf','pdf-text','jpg-to-pdf','sign-pdf'].includes(t.slug))t.related.unshift('document-scanner')
}
export const toolName = (tool, t) => tool.size ? t('sizeToolTitle', { size: tool.size }) : t(tool.slug + '.0');
export function groupedTools(category, menu = false) {
  return Object.keys(groups).map(key => ({
    key, tools: availableTools.filter(tool => tool.category === category && tool.subcategory === key && (!menu || tool.menuRank !== null))
      .sort((a,b) => (a.menuRank ?? 99) - (b.menuRank ?? 99)),
  })).filter(group => group.tools.length);
}

const normalize = value => value.toLowerCase().replace(/[-_]/g, ' ').replace(/(\d)\s+(kb|mb)/g, '$1$2').trim();
export function searchTools(query, t, pool = availableTools) {
  const q = normalize(query);
  if (!q) return pool;
  const words = q.split(/\s+/);
  return pool.map(tool => {
    const title = normalize(toolName(tool,t) + ' ' + tool.name + ' ' + tool.slug);
    const text = normalize([title, tool.keywords, tool.category, t(tool.category), ...groups[tool.subcategory],
      tool.description, tool.size ? '' : t(tool.slug + '.1')].join(' '));
    if (!words.every(word => /^\d+kb$/.test(word) ? text.split(/\s+/).includes(word) : text.includes(word))) return null;
    const score = (normalize(tool.keywords).startsWith(q) && !tool.size ? 25 : 0) + (title.includes(q) ? 20 : 0) + (tool.size && words.includes(normalize(tool.size)) ? 30 : 0)
      + words.filter(word => title.includes(word)).length * 3 + Number(tool.popular);
    return { tool, score };
  }).filter(Boolean).sort((a,b) => b.score - a.score).map(item => item.tool);
}
