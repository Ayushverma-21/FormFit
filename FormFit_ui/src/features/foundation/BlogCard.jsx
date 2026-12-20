import { memo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Clock3 } from 'lucide-react';
import { articlesCopy } from './content/articlesContent';
import { categoryTitle, formatDate, pick, readingLabel } from './articleDisplay';

export default memo(function BlogCard({ article, lang }) {
  const title = pick(article.title, lang);
  const date = article.updated && formatDate(article.updated, lang);
  const updated = date && articlesCopy[lang].updated.replace('{{date}}', date);

  return (
    <article className="h-full min-w-0">
      <Link to={`/articles/${article.slug}`} className="ff-listing overflow-hidden" aria-label={title}>
        <div className="aspect-video shrink-0 overflow-hidden">
          <img className="ff-cover h-full w-full object-cover" src={`/guides/${article.slug}.svg`}
            alt="" width="480" height="270" loading="lazy" decoding="async" />
        </div>
        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-start justify-between gap-2">
            <span className="ff-action text-xs font-semibold leading-5">{categoryTitle(article.category, lang)}</span>
            <ArrowUpRight className="ff-card-arrow" size={18} aria-hidden="true" />
          </div>
          <h3 className="mt-2 line-clamp-2 text-lg font-bold leading-7 tracking-tight" title={title}>{title}</h3>
          <p className="ff-summary mb-5 mt-2 line-clamp-3 text-sm leading-6">{pick(article.excerpt, lang)}</p>
          <div className="ff-summary mt-auto flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs leading-5">
            <span className="inline-flex items-center gap-1.5">
              <Clock3 size={14} aria-hidden="true" />{readingLabel(article, lang)}
            </span>
            {date && <time dateTime={article.updated} aria-label={updated} title={updated}>{date}</time>}
          </div>
        </div>
      </Link>
    </article>
  );
});
