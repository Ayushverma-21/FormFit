import BlogCard from './BlogCard';
import ToolCard from './ToolCard';
import { categoryTitle, formatDate, pick, readingLabel } from './articleDisplay';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import * as Icons from '../../components/common/icons';
import useDocumentHead from '../../hooks/useDocumentHead';
import { availableTools } from './catalog';
import {
  articleBySlug, articleCategories, articles, articlesCopy,
} from './content/articlesContent';

const { ArrowLeft, BookOpen, Clock, Search, ShieldCheck } = Icons;

const toolBySlug = new Map(availableTools.map(tool => [tool.slug, tool]));
const languageOf = i18n => (i18n.resolvedLanguage === 'hi' ? 'hi' : 'en');

export default function ArticlesPage() {
  const { t, i18n } = useTranslation('foundation');
  const lang = languageOf(i18n);
  const copy = articlesCopy[lang];
  const [params, setParams] = useSearchParams();
  const query = params.get('q') || '';
  const category = params.get('category') || 'all';

  useDocumentHead({
    title: `${copy.heading} | FormFit`,
    description: t('articlesIntro'),
    canonicalPath: '/articles',
  });

  const update = (key, value, emptyValue = '') => {
    const next = new URLSearchParams(params);
    if (!value || value === emptyValue) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = articles.filter(article => {
    if (category !== 'all' && article.category !== category) return false;
    if (!normalizedQuery) return true;
    const haystack = `${pick(article.title, lang)} ${pick(article.excerpt, lang)} ${categoryTitle(article.category, lang)}`.toLowerCase();
    return haystack.includes(normalizedQuery);
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <header data-gsap-reveal className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-700 dark:text-ff-accent">{copy.eyebrow}</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{copy.heading}</h1>
        <p className="mt-4 leading-7 text-slate-600 dark:text-ff-heading">{t('articlesIntro')}</p>
      </header>

      <div className="ff-card mt-8 space-y-4 p-4 sm:p-5">
        <label htmlFor="article-search" className="block text-sm font-medium">
          <span className="mb-2 block">{copy.searchLabel}</span>
          <span className="relative block">
            <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-2.5 text-slate-400 dark:text-ff-muted" size={17} />
            <input
              id="article-search"
              type="search"
              className="ff-input pl-10"
              placeholder={copy.searchPlaceholder}
              value={query}
              onChange={event => update('q', event.target.value)}
            />
          </span>
        </label>
        <div role="group" aria-label={copy.filterLabel} className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={category === 'all'}
            onClick={() => update('category', 'all', 'all')}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${category === 'all' ? 'bg-indigo-600 text-white dark:bg-ff-button' : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-ff-border dark:bg-ff-card dark:text-ff-heading dark:hover:bg-ff-hover'}`}
          >
            {copy.all}
          </button>
          {articleCategories.map(item => (
            <button
              key={item.id}
              type="button"
              aria-pressed={category === item.id}
              onClick={() => update('category', item.id)}
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${category === item.id ? 'bg-indigo-600 text-white dark:bg-ff-button' : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-ff-border dark:bg-ff-card dark:text-ff-heading dark:hover:bg-ff-hover'}`}
            >
              {pick(item.title, lang)}
            </button>
          ))}
        </div>
      </div>

      <p role="status" className="mt-6 text-sm text-slate-600 dark:text-ff-heading">
        {(filtered.length === 1 ? copy.resultCountOne : copy.resultCount.replace('{{count}}', String(filtered.length)))}
      </p>

      {filtered.length > 0 ? (
        <div className="ff-blog-grid mt-4">
          {filtered.map(article => (
            <BlogCard key={article.slug} article={article} lang={lang} />
          ))}
        </div>
      ) : (
        <div className="ff-card mt-4 p-6 text-sm leading-6 text-slate-600 dark:text-ff-heading">{copy.empty}</div>
      )}

      <aside data-gsap-reveal className="mt-12 flex flex-col gap-5 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-6 dark:border-ff-accent-border dark:bg-ff-accent-bg sm:flex-row sm:items-start">
        <ShieldCheck size={22} className="shrink-0 text-indigo-600 dark:text-ff-accent" aria-hidden="true" />
        <div>
          <p className="text-sm leading-7 text-[#34407A] dark:text-ff-heading">{copy.generalNote}</p>
          <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-ff-heading">{copy.sourceNote}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link to="/faq" className="ff-btn-secondary px-3.5 py-2 text-sm">{t('footerFaq')}</Link>
            <Link to="/about" className="ff-btn-secondary px-3.5 py-2 text-sm">{t('about')}</Link>
            <Link to="/all-tools" className="ff-btn-primary px-3.5 py-2 text-sm">{copy.ctaTools}</Link>
          </div>
        </div>
      </aside>
    </div>
  );
}

export function ArticlePage() {
  const { slug } = useParams();
  const { i18n } = useTranslation('foundation');
  const lang = languageOf(i18n);
  const copy = articlesCopy[lang];
  const article = articleBySlug.get(slug);

  useDocumentHead(article ? {
    title: `${pick(article.title, lang)} | FormFit`,
    description: pick(article.excerpt, lang),
    canonicalPath: `/articles/${article.slug}`,
  } : {
    title: `${copy.notFoundTitle} | FormFit`,
    description: copy.notFoundBody,
    canonicalPath: '/articles',
  });

  if (!article) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-700 dark:text-ff-accent">{copy.eyebrow}</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">{copy.notFoundTitle}</h1>
        <p className="mt-4 leading-7 text-slate-600 dark:text-ff-heading">{copy.notFoundBody}</p>
        <Link to="/articles" className="ff-btn-primary mt-6">
          <ArrowLeft size={16} aria-hidden="true" /> {copy.notFoundCta}
        </Link>
      </section>
    );
  }

  const Icon = Icons[article.icon] || BookOpen;
  const relatedTools = article.toolSlugs.map(toolSlug => toolBySlug.get(toolSlug)).filter(Boolean);
  const moreArticles = articles.filter(item => item.slug !== article.slug).slice(0, 3);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14">
      <nav aria-label={copy.eyebrow} className="text-sm text-slate-500 dark:text-ff-muted">
        <Link to="/articles" className="inline-flex items-center gap-1.5 rounded-sm font-semibold text-indigo-700 hover:underline dark:text-ff-accent">
          <ArrowLeft size={15} aria-hidden="true" /> {copy.backToArticles}
        </Link>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <article className="min-w-0">
          <header data-gsap-reveal>
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-ff-accent-bg dark:text-ff-accent">
                <Icon size={15} aria-hidden="true" />
                {categoryTitle(article.category, lang)}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-ff-muted">
                <Clock size={14} aria-hidden="true" />
                {readingLabel(article, lang)}
              </span>
            </div>
            <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">{pick(article.title, lang)}</h1>
            <p className="mt-4 text-lg leading-8 text-slate-600 dark:text-ff-heading">{pick(article.excerpt, lang)}</p>
            <p className="mt-4 text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-ff-muted">
              {copy.updated.replace('{{date}}', formatDate(article.updated, lang))}
            </p>
          </header>

          <div className="mt-8 space-y-9">
            {article.sections.map(section => (
              <section key={pick(section.heading, 'en')} data-gsap-reveal>
                <h2 className="text-2xl font-bold tracking-tight">{pick(section.heading, lang)}</h2>
                <div className="mt-3 space-y-4">
                  {section.paragraphs.map(paragraph => (
                    <p key={pick(paragraph, 'en')} className="leading-8 text-slate-600 dark:text-ff-heading">{pick(paragraph, lang)}</p>
                  ))}
                  {section.bullets?.length > 0 && (
                    <ul className="space-y-2.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-ff-border dark:bg-ff-card/50">
                      {section.bullets.map(bullet => (
                        <li key={pick(bullet, 'en')} className="flex gap-2.5 text-sm leading-7 text-slate-700 dark:text-ff-heading">
                          <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500 dark:bg-ff-accent" />
                          <span>{pick(bullet, lang)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            ))}
          </div>

          <aside data-gsap-reveal className="mt-10 rounded-2xl border border-amber-200 bg-amber-50/80 p-5 text-sm leading-7 text-amber-950 dark:border-ff-warning-border dark:bg-ff-warning-bg dark:text-ff-warning">
            {copy.generalNote}
          </aside>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link to="/articles" className="ff-btn-secondary">
              <ArrowLeft size={16} aria-hidden="true" /> {copy.backToArticles}
            </Link>
            <Link to="/faq" className="ff-btn-secondary">{copy.ctaFaq}</Link>
          </div>
        </article>

        <aside aria-labelledby="related-tools-title" className="min-w-0">
          <h2 id="related-tools-title" className="text-lg font-bold">{copy.relatedTools}</h2>
          <p className="ff-summary mt-1.5 text-sm leading-6">{copy.relatedToolsIntro}</p>
          <ul className="ff-tool-grid mt-4 lg:grid-cols-1 xl:grid-cols-1">
            {relatedTools.map(tool => <li key={tool.slug}><ToolCard tool={tool} /></li>)}
          </ul>
        </aside>
      </div>

      <section aria-labelledby="more-guides-title" className="mt-16">
        <h2 id="more-guides-title" className="text-2xl font-bold tracking-tight">{copy.moreGuides}</h2>
        <div className="ff-blog-grid mt-5">
          {moreArticles.map(item => <BlogCard key={item.slug} article={item} lang={lang} />)}
        </div>
      </section>
    </div>
  );
}
