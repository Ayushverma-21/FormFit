import { categories, registry } from '../features/foundation/catalog.js';
import { foundationTranslations } from '../features/foundation/translations.js';
import { faqPageCopy } from '../features/foundation/content/faqContent.js';
import { aboutCopy } from '../features/foundation/content/aboutContent.js';
import { contactCopy } from '../features/foundation/content/contactContent.js';
import { articleBySlug, articles, articlesCopy } from '../features/foundation/content/articlesContent.js';
import { legalContent } from '../pages/legal/content.js';
import { examCategories } from '../data/examCategories.js';

const languageOf = language => (language === 'hi' ? 'hi' : 'en');

export const publicPaths = [
  ...examCategories.map(category => category.path),
  ...categories.map(category => '/' + category + '-tools'),
  '/', '/download', '/exam-photo-resizer', '/all-tools', '/about', '/contact', '/faq', '/articles',
  ...articles.map(article => `/articles/${article.slug}`),
  ...Object.keys(legalContent),
  ...registry.map(tool => tool.route),
];

export function pageMetadata(path, language = 'en') {
  const lang = languageOf(language);
  const t = foundationTranslations[lang] || foundationTranslations.en;
  const exam = examCategories.find(item => item.path === path);
  if (exam) {
    const label = lang === 'hi' ? 'फ़ोटो, हस्ताक्षर और PDF टूल्स' : 'Photo, Signature & PDF Tools';
    return {
      path, indexable: true, image: exam.image,
      title: `${exam.name[lang]} ${label} | FormFit`,
      description: `${exam.description[lang]} ${exam.exams[lang]}.`,
    };
  }
  const directory = categories.find(category => path === '/' + category + '-tools');
  const tool = registry.find(item => item.route === path);
  const article = path.startsWith('/articles/') ? articleBySlug.get(path.slice('/articles/'.length)) : null;
  let title, description, indexable = false;
  if (path === '/exam-photo-resizer') {
    title = lang === 'hi' ? 'परीक्षा के आधिकारिक स्रोत | FormFit' : 'Official examination sources | FormFit';
    description = lang === 'hi' ? 'अपनी परीक्षा की आधिकारिक वेबसाइट देखें।' : 'Find official exam websites and check the current notice before resizing.';
  } else if (directory) {
    title = t[directory] + ' | FormFit';
    description = {
      ai: ['Portrait segmentation, neural enlargement and conventional filters.', 'पोर्ट्रेट, इमेज अपस्केलिंग और सामान्य फ़िल्टर।'],
      video: ['Edit short clips with browser codecs.', 'ब्राउज़र में छोटे वीडियो संपादित करें।'],
      image: ['Compress, resize, crop and convert images in your browser.', 'ब्राउज़र में इमेज कंप्रेस करें, आकार बदलें, क्रॉप करें और फ़ॉर्मेट बदलें।'],
      pdf: ['Combine documents, arrange pages and convert PDFs and images.', 'दस्तावेज़ मिलाएँ, पेज व्यवस्थित करें और PDF व इमेज बदलें।'],
      exam: ['Prepare photos and signatures with custom dimensions. Check the official notice for your exam before submitting.', 'अपने माप से फ़ोटो और हस्ताक्षर तैयार करें। आवेदन से पहले परीक्षा की आधिकारिक सूचना जाँचें।'],
    }[directory][Number(lang === 'hi')];
    indexable = true;
  } else if (tool && tool.status === 'coming-soon') {
    title = `${tool.size ? t.sizeToolTitle.replace('{{size}}', tool.size) : t[tool.slug][0]} — ${t.soon} | FormFit`;
    description = t.soonBody;
  } else if (tool) {
    title = `${tool.size ? t.sizeToolTitle.replace('{{size}}', tool.size) : t[tool.slug][0]} | FormFit`;
    description = tool.size ? t.sizeToolDescription.replace('{{size}}', tool.size) : t[tool.slug][1];
    indexable = true;
  } else if (path === '/') { title = 'FormFit'; description = t.intro; indexable = true; }
  else if (path === '/download') {title=t.getApp+' | FormFit'; description=t.installDescription; indexable=true;}
  else if (path === '/all-tools') { title = `${t.all} | FormFit`; description = t.toolsIntro; indexable = true; }
  else if (path === '/about') { title = `${t.about} | FormFit`; description = aboutCopy[lang].metaDescription; indexable = true; }
  else if (path === '/contact') { title = `${contactCopy[lang].metaTitle} | FormFit`; description = contactCopy[lang].metaDescription; }
  else if (path === '/faq') { title = `${faqPageCopy[lang].heading} | FormFit`; description = t.faqDescription; indexable = true; }
  else if (path === '/articles') { return { path, title: articlesCopy[lang].heading + ' | FormFit', description: articlesCopy[lang].intro, indexable: true, image: '/guides/compress-image-to-exact-kb.jpg' }; }
  else if (article) {
    title = `${article.title[lang] || article.title.en} | FormFit`;
    return { path, title, description: article.excerpt[lang], indexable: true, ogType: 'article', image: '/guides/' + article.slug + '.jpg' };
  } else if (legalContent[path]) { const content = legalContent[path][lang] || legalContent[path].en; title = `${content[0]} | FormFit`; description = content[1][0]; indexable = true; }
  else { title = `${t.notFound} | FormFit`; description = t.disclaimer; }
  return { path, title, description, indexable };
}
