import { Link, useLocation, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import Breadcrumbs from '../../components/common/Breadcrumbs';
import useDocumentHead from '../../hooks/useDocumentHead';
import { pageMetadata } from '../../utils/seoPages';
import { availableTools, toolName } from './catalog';
import { articleBySlug, articles, articlesCopy } from './content/articlesContent';
import { categoryTitle, formatDate, readingLabel } from './articleDisplay';
import ArticleThumbnail from './ArticleThumbnail';
import BlogCard, { ArticleByline } from './BlogCard';

const origin = (import.meta.env.VITE_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
const tools = new Map(availableTools.map(tool => [tool.slug, tool]));

function TableOfContents({ article, lang }) {
  const { state } = useLocation();
  const title = lang === 'hi' ? 'इस लेख में' : 'On this page';
  return <nav aria-label={title} className="rounded-2xl border border-ff-border bg-ff-card p-5">
    <h2 className="font-bold">{title}</h2>
    <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 marker:text-ff-muted">
      {article.sections.map(({ heading }, i) => <li key={heading.en}>
        <Link className="ff-action hover:underline" state={state} to={'#section-' + (i + 1)}>{heading[lang]}</Link>
      </li>)}
    </ol>
  </nav>;
}

function RelatedArticles({ article, lang, returnSearch }) {
  const score = item => Number(item.category === article.category) * 4 +
    item.toolSlugs.filter(slug => article.toolSlugs.includes(slug)).length;
  const related = articles.filter(item => item !== article).sort((a,b) => score(b) - score(a)).slice(0,3);
  return <section className="mt-14" aria-labelledby="more-guides-title">
    <h2 id="more-guides-title" className="text-2xl font-bold">{articlesCopy[lang].moreGuides}</h2>
    <div className="ff-blog-grid mt-5">
      {related.map(item => <BlogCard key={item.slug} article={item} lang={lang} returnSearch={returnSearch} />)}
    </div>
  </section>;
}

function Sources({ article, lang }) {
  if (!article.sources) return null;
  const hi = lang === 'hi';
  return <aside className="mt-6 rounded-xl border border-ff-border bg-ff-card p-5 text-sm leading-6">
    <h2 className="font-bold">{hi ? 'आधिकारिक स्रोत' : 'Official sources'} · {hi ? 'जाँच की तिथि' : 'Verified'} {formatDate(article.verified, lang)}</h2>
    <p className="my-2">{hi ? 'ये निर्देश केवल उल्लिखित भर्ती चक्र के हैं। अन्य वर्षों और संशोधनों की पुष्टि नहीं हुई है।' : 'These checks cover the cited cycles only. Other years and subsequent amendments are unverified.'}</p>
    {article.sources.map(({ label, url }) => <a key={url} href={url} className="ff-action block py-1 underline">{label} (PDF)</a>)}
  </aside>;
}

export default function ArticleLayout() {
  const { slug } = useParams();
  const { state } = useLocation();
  const { t, i18n } = useTranslation('foundation');
  const lang = i18n.resolvedLanguage === 'hi' ? 'hi' : 'en';
  const copy = articlesCopy[lang];
  const article = articleBySlug.get(slug);
  const meta = pageMetadata('/articles/' + slug, lang);
  useDocumentHead(article ? { ...meta, canonicalPath: meta.path } : {
    title: copy.notFoundTitle + ' | FormFit', description: copy.notFoundBody, canonicalPath: '/articles',
  });
  if (!article) return <section className="mx-auto max-w-3xl px-4 py-20">
    <h1 className="text-3xl font-bold">{copy.notFoundTitle}</h1>
    <p className="my-5">{copy.notFoundBody}</p>
    <Link to="/articles" className="ff-btn-primary">{copy.notFoundCta}</Link>
  </section>;

  const title = article.title[lang];
  const back = { pathname: '/articles', search: state?.returnSearch || '' };
  const schema = {
    '@context': 'https://schema.org', '@type': 'Article', headline: title,
    mainEntityOfPage: origin + meta.path, description: meta.description, image: origin + meta.image,
    author: { '@type': 'Organization', name: 'FormFit Editorial Team', url: origin + '/editorial-policy' },
    publisher: { '@type': 'Organization', name: 'FormFit', url: origin + '/' },
    datePublished: article.published, dateModified: article.updated, inLanguage: lang,
    articleSection: categoryTitle(article.category, lang),
  };

  return <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
    <Breadcrumbs items={[{ label: t('articles'), to: '/articles' }, { label: title }]} />
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replaceAll('<', '\\u003c') }} />
      <header className="max-w-4xl pt-3">
        <p className="ff-action text-sm font-semibold">{categoryTitle(article.category, lang)} · {readingLabel(article, lang)}</p>
        <h1 className="my-4 text-3xl font-bold tracking-tight sm:text-4xl sm:leading-tight">{title}</h1>
        <ArticleByline article={article} lang={lang} full />
        <p className="mt-4 max-w-[68ch] text-lg leading-8">{article.excerpt[lang]}</p>
      </header>
      <div className="mt-7 grid gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
        <div className="overflow-hidden rounded-2xl"><ArticleThumbnail article={article} lang={lang} featured /></div>
        <div className="lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1"><TableOfContents article={article} lang={lang} /></div>
        <div className="min-w-0 max-w-[70ch]">
          <Sources article={article} lang={lang} />
          {article.sections.map(({ heading, paragraphs, bullets }, i) =>
            <section key={heading.en} id={'section-' + (i+1)} tabIndex={-1} className="mt-8 scroll-mt-24">
              <h2 className="text-2xl font-bold tracking-tight">{heading[lang]}</h2>
              {paragraphs.map(p => <p key={p.en} className="mt-3 text-[17px] leading-8">{p[lang]}</p>)}
              {bullets && <ul className="mt-4 list-disc space-y-2 pl-6 leading-7 marker:text-ff-link">
                {bullets.map(p => <li key={p.en}>{p[lang]}</li>)}
              </ul>}
            </section>)}
          <section className="mt-9 rounded-2xl border border-ff-border bg-ff-card p-5">
            <h2 className="mb-2 text-xl font-bold">{copy.relatedTools}</h2>
             {article.slug==='install-and-work-offline'&&<Link className="ff-btn-primary" to="/download">{t('getApp')}</Link>}
            {article.toolSlugs.map(id => <Link className="ff-action flex items-center justify-between gap-2 py-2 font-medium hover:underline" key={id} to={tools.get(id).route}>
              {toolName(tools.get(id), t)}<ArrowUpRight size={18} aria-hidden="true" />
            </Link>)}
          </section>
          <p className="ff-summary my-6 text-sm leading-6">{copy.generalNote}</p>
          <div className="flex flex-wrap items-center gap-5 text-sm">
            <Link className="ff-btn-secondary" to={back}><ArrowLeft size={16} aria-hidden="true" />{copy.backToArticles}</Link>
            <Link className="ff-action underline" to="/editorial-policy">{lang === 'hi' ? 'संपादकीय नीति' : 'Editorial policy'}</Link>
          </div>
        </div>
      </div>
    </article>
    <RelatedArticles article={article} lang={lang} returnSearch={state?.returnSearch} />
  </div>;
}
