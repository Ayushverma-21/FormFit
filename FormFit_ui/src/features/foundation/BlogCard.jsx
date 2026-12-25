import { memo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock3 } from 'lucide-react';
import { articlesCopy } from './content/articlesContent';
import { categoryTitle, formatDate, readingLabel } from './articleDisplay';
import ArticleThumbnail from './ArticleThumbnail';

export function ArticleByline({ article, lang, full = false }) {
  const hi = lang === 'hi';
  const date = value => <time dateTime={value}>{formatDate(value, lang)}</time>;
  return <div className="ff-summary flex flex-wrap items-center gap-x-3 gap-y-1 text-xs leading-5">
    <span className="font-semibold text-ff-heading">{hi ? 'FormFit संपादकीय टीम' : 'FormFit Editorial Team'}</span>
    {article.published && <span>{hi ? 'प्रकाशित' : 'Published'} {date(article.published)}</span>}
    {full && !article.published && <span>{hi ? 'पहली प्रकाशन तिथि उपलब्ध नहीं है' : 'Original publication date unavailable'}</span>}
    {(full || !article.published) && <span>{hi ? 'अपडेट' : 'Updated'} {date(article.updated)}</span>}
  </div>;
}

export default memo(function BlogCard({ article, lang, returnSearch = '', heading: Heading = 'h3' }) {
  const title = article.title[lang];
  return <article className="h-full min-w-0">
    <Link to={`/articles/${article.slug}`} state={{ returnSearch }} className="ff-listing overflow-hidden" aria-label={title}>
      <ArticleThumbnail article={article} lang={lang} />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="ff-action rounded-md bg-ff-accent-bg px-2 py-1 font-semibold dark:text-ff-accent">{categoryTitle(article.category, lang)}</span>
          <span className="ff-summary inline-flex items-center gap-1"><Clock3 size={14} aria-hidden="true" />{readingLabel(article, lang)}</span>
        </div>
        <Heading className="mt-3 text-xl font-bold leading-7 tracking-tight">{title}</Heading>
        <p className="ff-summary mb-5 mt-2 text-sm leading-6">{article.excerpt[lang]}</p>
        <div className="mt-auto border-t border-ff-border pt-3">
          <ArticleByline article={article} lang={lang} />
          <span className="ff-action mt-3 flex items-center justify-between text-sm font-semibold">
            {articlesCopy[lang].readGuide}<ArrowRight className="ff-card-arrow" size={18} aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  </article>;
});
