import assert from 'node:assert/strict';
import { fileSizeTools, foundationTools } from '../src/features/foundation/catalog.js';
import { foundationTranslations } from '../src/features/foundation/translations.js';
import { allFaqs, faqCategories, faqPageCopy } from '../src/features/foundation/content/faqContent.js';
import { aboutCopy } from '../src/features/foundation/content/aboutContent.js';
import { CONTACT_EMAIL, contactCopy } from '../src/features/foundation/content/contactContent.js';
import { articleBySlug, articleCategories, articles, articlesCopy } from '../src/features/foundation/content/articlesContent.js';
import { legalContent } from '../src/pages/legal/content.js';

const allTools = [...foundationTools, ...fileSizeTools];
const toolSlugs = new Set(allTools.map(tool => tool.slug));
const articleSlugs = new Set(articles.map(article => article.slug));
const routePaths = new Set([
  '/', '/all-tools', '/about', '/contact', '/privacy', '/faq', '/articles', '/sitemap.xml',
  ...articles.map(article => `/articles/${article.slug}`),
  ...Object.keys(legalContent),
  ...allTools.map(tool => `/${tool.slug}`),
]);
const assertInternalLink = (to, label) => {
  assert.ok(typeof to === 'string' && to.startsWith('/') && !to.startsWith('//'), `${label}: internal path only (${to})`);
  const pathOnly = to.split(/[?#]/)[0];
  assert.ok(routePaths.has(pathOnly), `${label}: route ${pathOnly} is not wired`);
};
const pickPair = (value, label) => {
  for (const lang of ['en', 'hi']) {
    assert.ok(typeof value?.[lang] === 'string' && value[lang].trim().length > 0, `${label}: missing ${lang}`);
  }
};

assert.equal(foundationTranslations.en.articles, 'Articles');
assert.ok(foundationTranslations.en.faqDescription && foundationTranslations.hi.faqDescription);
assert.ok(foundationTranslations.en.allArticles && foundationTranslations.hi.allArticles);
assert.ok(foundationTranslations.en.viewAllFaqs && foundationTranslations.hi.viewAllFaqs);
for (const tool of foundationTools) {
  for (const lang of ['en', 'hi']) {
    const entry = foundationTranslations[lang][tool.slug];
    assert.ok(Array.isArray(entry) && entry.length === 2 && entry.every(text => typeof text === 'string' && text.trim()), `${lang} translation missing for ${tool.slug}`);
  }
}
for (const lang of ['en', 'hi']) {
  assert.ok(foundationTranslations[lang].sizeToolTitle.includes('{{size}}'));
  assert.ok(foundationTranslations[lang].sizeToolDescription.includes('{{size}}'));
  for (const tool of fileSizeTools) {
    assert.ok(tool.size && tool.slug.startsWith('resize-image-to-'));
  }
}

assert.equal(faqCategories.length, 5);
assert.equal(allFaqs.length, 20);
assert.equal(new Set(faqCategories.map(category => category.id)).size, faqCategories.length);
assert.equal(new Set(allFaqs.map(question => question.id)).size, allFaqs.length);
assert.ok(allFaqs.filter(question => question.featured).length >= 3);
for (const question of allFaqs) {
  pickPair(question.q, `faq ${question.id} question`);
  pickPair(question.a, `faq ${question.id} answer`);
  assert.ok(question.categoryTitle.en && question.categoryTitle.hi);
  for (const link of question.links || []) {
    assertInternalLink(link.to, `faq ${question.id} link`);
    pickPair(link.label, `faq ${question.id} link label`);
  }
}
for (const lang of ['en', 'hi']) {
  for (const key of ['eyebrow', 'heading', 'intro', 'searchLabel', 'searchPlaceholder', 'filterLabel', 'all', 'resultCount', 'resultCountOne', 'empty', 'stillTitle', 'stillBody']) {
    assert.ok(typeof faqPageCopy[lang][key] === 'string' && faqPageCopy[lang][key].trim(), `faq copy ${lang}.${key}`);
  }
}

assert.equal(articleCategories.length, 6);
assert.equal(articles.length, 24);
assert.equal(articleBySlug.size, articles.length);
assert.equal(new Set(articles.map(article => article.slug)).size, articles.length);
const categoryIds = new Set(articleCategories.map(category => category.id));
for (const lang of ['en', 'hi']) {
  assert.equal(new Set(articles.map(article => article.title[lang])).size, articles.length, `unique ${lang} article titles`);
  for (const key of ['eyebrow', 'heading', 'intro', 'searchLabel', 'filterLabel', 'all', 'resultCount', 'resultCountOne', 'empty', 'generalNote', 'readGuide', 'readMinutes', 'updated', 'backToArticles', 'relatedTools', 'relatedToolsIntro', 'moreGuides', 'notFoundTitle', 'notFoundBody', 'notFoundCta', 'ctaTitle', 'ctaBody', 'ctaTools', 'ctaFaq']) {
    assert.ok(typeof articlesCopy[lang][key] === 'string' && articlesCopy[lang][key].trim(), `articles copy ${lang}.${key}`);
  }
}
for (const article of articles) {
  assert.match(article.slug, /^[a-z0-9-]+$/);
  assert.ok(categoryIds.has(article.category), `article ${article.slug} category`);
  for (const lang of ['en', 'hi']) {
    const fields = [article.excerpt, ...article.sections.flatMap(s => [s.heading, ...s.paragraphs, ...(s.bullets ?? [])])];
    const count = fields.map(value => value[lang]).join(' ').match(/[\p{L}\p{N}\p{M}]+/gu).length;
    assert.equal(article.readMinutes[lang], Math.ceil(count / 200));
  }
  assert.match(article.updated, /^\d{4}-\d{2}-\d{2}$/);
  pickPair(article.title, `article ${article.slug} title`);
  pickPair(article.excerpt, `article ${article.slug} excerpt`);
  assert.ok(ArticleSectionsValid(article));
  assert.ok(article.sections.length >= 3, `article ${article.slug} sections`);
  assert.ok(article.toolSlugs.length >= 3, `article ${article.slug} related tools`);
  for (const slug of article.toolSlugs) {
    assert.ok(toolSlugs.has(slug), `article ${article.slug} tool ${slug} is real`);
    const tool = allTools.find(item => item.slug === slug);
    assert.notEqual(tool.status, 'coming-soon', `article ${article.slug} tool ${slug} is available now`);
  }
}
function ArticleSectionsValid(article) {
  for (const [index, section] of article.sections.entries()) {
    const label = `article ${article.slug} section ${index}`;
    if (!section.heading?.en || !section.heading?.hi) return false;
    if (!Array.isArray(section.paragraphs) || !section.paragraphs.length) return false;
    if (!section.paragraphs.every(paragraph => paragraph?.en?.trim() && paragraph?.hi?.trim())) return false;
    if (section.bullets && !section.bullets.every(bullet => bullet?.en?.trim() && bullet?.hi?.trim())) return false;
  }
  return true;
}

for (const lang of ['en', 'hi']) {
  const copy = aboutCopy[lang];
  assert.ok(copy.metaDescription.length > 40 && copy.heading && copy.intro);
  assert.ok(copy.missionBody.length >= 2 && copy.missionBody.every(Boolean));
  assert.ok(copy.principles.length === 4 && copy.principles.every(item => item.title && item.body));
  assert.ok(copy.howSteps.length === 3 && copy.howSteps.every(item => item.title && item.body));
  assert.ok(copy.availableGroups.length === 3 && copy.availableGroups.every(item => item.title && item.body && item.link));
  for (const group of copy.availableGroups) assertInternalLink(group.to, `about ${lang} group`);
  for (const [to, label] of copy.trustLinks) {
    assertInternalLink(to, `about ${lang} trust link`);
    assert.ok(label.trim());
  }
  assert.ok(copy.plannedBody && copy.ctaTitle && copy.ctaBody && copy.ctaTools && copy.ctaArticles);
}

for (const lang of ['en', 'hi']) {
  const copy = contactCopy[lang];
  for (const key of ['metaTitle', 'metaDescription', 'eyebrow', 'heading', 'intro', 'statusBadge', 'statusTitle', 'helpTitle', 'helpIntro', 'reportTitle', 'reportIntro', 'reportNote', 'privacyTitle', 'privacyBody', 'privacyLink', 'ctaTitle', 'ctaBody', 'ctaTools', 'ctaFaq', 'homeEyebrow', 'homeTitle', 'homeBody', 'homeStatus', 'homeCta', 'homeFaq', 'connectTitle', 'connectSubject', 'connectButton', 'connectNote', 'connectBody', 'connectEmailLabel', 'connectEyebrow']) {
    assert.ok(typeof copy[key] === 'string' && copy[key].trim(), `contact copy ${lang}.${key}`);
  }
  assert.ok(Array.isArray(copy.statusBody) && copy.statusBody.length >= 2 && copy.statusBody.every(text => text.trim()), `contact status body ${lang}`);
  assert.ok(Array.isArray(copy.reportItems) && copy.reportItems.length >= 3 && copy.reportItems.every(text => text.trim()), `contact report items ${lang}`);
  assert.equal(copy.helpCards.length, 4, `contact help cards ${lang}`);
  for (const card of copy.helpCards) {
    assert.ok(card.icon && card.title.trim() && card.body.trim() && card.link.trim(), `contact help card ${lang}`);
    assertInternalLink(card.to, `contact ${lang} help card`);
  }
  assert.ok(copy.metaDescription.includes(CONTACT_EMAIL));
  assert.doesNotMatch(JSON.stringify(copy).replaceAll(CONTACT_EMAIL, ""), /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}|mailto:|tel:/i, `contact ${lang} must not publish placeholder contact details`);
}

for (const [path, entry] of Object.entries(legalContent)) {
  for (const lang of ['en', 'hi']) {
    assert.ok(Array.isArray(entry[lang]) && entry[lang].length === 2 && entry[lang][1].length >= 1, `legal ${path} ${lang}`);
  }
}
assert.doesNotMatch(legalContent['/terms'].en[1].join(' '), /does not provide file-processing downloads/i);

console.log('PASS content integrity: 24 guides, 20 FAQs, About/Contact and legal copy in EN/HI, real related-tool slugs and wired internal links');