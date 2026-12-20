import { articleCategories, articlesCopy } from './content/articlesContent.js';

export const pick = (value, lang) => value?.[lang] ?? value?.en ?? '';

export function categoryTitle(id, lang) {
  return pick(articleCategories.find(category => category.id === id)?.title, lang);
}

export function formatDate(iso, lang) {
  try {
    return new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN' : 'en-IN', {
      day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
    }).format(new Date(`${iso}T00:00:00Z`));
  } catch {
    return iso;
  }
}

export function readingLabel(article, lang) {
  return articlesCopy[lang].readMinutes.replace('{{count}}', String(article.readMinutes[lang]));
}
