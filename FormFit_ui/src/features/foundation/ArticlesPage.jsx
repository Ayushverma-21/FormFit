import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';
import Breadcrumbs from '../../components/common/Breadcrumbs';
import useDocumentHead from '../../hooks/useDocumentHead';
import { pageMetadata } from '../../utils/seoPages';
import { articleCategories, articles, articlesCopy } from './content/articlesContent';
import { categoryTitle } from './articleDisplay';
import { ArticleFilters, ArticlePagination } from './ArticleDiscovery';
import BlogCard from './BlogCard';

export { default as ArticlePage } from './ArticleLayout';

const pageSize = 6;
const searchText = new Map(articles.map(article => [article.slug,
  ['en', 'hi'].flatMap(lang => [article.title[lang], article.excerpt[lang], categoryTitle(article.category, lang)])
    .join(' ').normalize().toLowerCase(),
]));

export default function ArticlesPage() {
  const { i18n, t } = useTranslation('foundation');
  const lang = i18n.resolvedLanguage === 'hi' ? 'hi' : 'en';
  const copy = articlesCopy[lang];
  const [params, setParams] = useSearchParams();
  const query = params.get('q') || '';
  const category = articleCategories.find(item => item.id === params.get('category'))?.id || '';
  const terms = query.normalize().trim().toLowerCase().split(/\s+/);
  const filtered = articles.filter(article => (!category || category === article.category)
    && terms.every(term => searchText.get(article.slug).includes(term)));
  const pages = Math.ceil(filtered.length / pageSize);
  const requested = Number(params.get('page'));
  const page = Number.isSafeInteger(requested) ? Math.max(1, Math.min(pages, requested)) : 1;
  const start = (page - 1) * pageSize;
  useDocumentHead({ ...pageMetadata('/articles', lang), canonicalPath: '/articles' });

  function update(key, value) {
    const next = new URLSearchParams(params);
    next.delete('page');
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }

  return <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
    <Breadcrumbs items={[{ label: t('articles') }]} />
    <header className="max-w-5xl">
      <p className="ff-action text-sm font-semibold">{copy.eyebrow}</p>
      <h1 className="mt-2 text-balance text-3xl font-bold tracking-tight sm:text-4xl">{copy.heading}</h1>
      <p className="ff-summary mt-3 max-w-3xl text-pretty leading-7">{copy.intro}</p>
    </header>
    <ArticleFilters {...{ lang, query, category, update }} />
    <div id="article-results" tabIndex={-1} className="mt-5 flex min-h-12 scroll-mt-24 flex-wrap items-center justify-between gap-2 border-t border-ff-divider text-sm">
      <p role="status" className="ff-summary">
        {filtered.length === 1 ? copy.resultCountOne : copy.resultCount.replace('{{count}}', filtered.length)}
        {pages > 1 && ` · ${start + 1}–${Math.min(start + pageSize, filtered.length)}`}
      </p>
      {(query || category) && <button className="ff-action inline-flex items-center gap-1 py-2 font-semibold" onClick={() => setParams({}, { replace: true })}>
        <X size={16} aria-hidden="true" />{lang === 'hi' ? 'फ़िल्टर हटाएँ' : 'Clear filters'}
      </button>}
    </div>
    {filtered.length ? <div className="ff-blog-grid mt-2">
      {filtered.slice(start, start + pageSize).map(article => <BlogCard heading="h2" key={article.slug} article={article} lang={lang} returnSearch={params.toString()} />)}
    </div> : <p className="ff-card p-6">{copy.empty}</p>}
    <ArticlePagination {...{ lang, params, page, pages }} />
    <footer className="ff-summary mt-10 border-t border-ff-divider pt-5 text-sm leading-6">
      {copy.generalNote} <Link className="ff-action underline" to="/editorial-policy">{lang === 'hi' ? 'संपादकीय नीति' : 'Editorial policy'}</Link>
    </footer>
  </div>;
}
