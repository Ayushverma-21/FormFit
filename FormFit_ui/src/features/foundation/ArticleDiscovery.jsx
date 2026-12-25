import { Link } from 'react-router-dom';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { articleCategories, articlesCopy } from './content/articlesContent';

export function ArticleFilters({ lang, query, category, update }) {
  const copy = articlesCopy[lang];
  return <div className="mt-7 space-y-4">
    <label className="relative block max-w-xl">
      <span className="sr-only">{copy.searchLabel}</span>
      <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ff-muted" size={18} />
      <input type="search" id="article-search" className="ff-input w-full pl-10" placeholder={copy.searchPlaceholder}
        value={query} onChange={event => update('q', event.target.value)} />
    </label>
    <div role="group" aria-label={copy.filterLabel} className="flex flex-wrap gap-2">
      {[{ id: '', title: { [lang]: copy.all } }, ...articleCategories].map(item =>
        <button key={item.id} type="button" aria-pressed={category === item.id} onClick={() => update('category', item.id)}
          className={`min-h-10 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${category === item.id
            ? 'border-ff-button bg-ff-button text-ff-button-ink' : 'border-ff-outline-border bg-ff-card text-ff-heading hover:border-ff-border-hover'}`}>
          {item.title[lang]}
        </button>)}
    </div>
  </div>;
}

export function ArticlePagination({ lang, params, page, pages }) {
  const hi = lang === 'hi';
  function link(number, child, label, rel) {
    const next = new URLSearchParams(params);
    if (number === 1) next.delete('page');
    else next.set('page', number);
    const active = number === page;
    return <Link key={number} rel={rel} to={{ pathname: '/articles', search: next.toString(), hash: '#article-results' }}
      aria-current={active ? 'page' : undefined} aria-label={label}
      className={`grid h-10 w-10 place-items-center rounded-lg border font-semibold ${active ? 'border-ff-button bg-ff-button text-ff-button-ink' : 'border-ff-outline-border bg-ff-card text-ff-heading hover:border-ff-border-hover'}`}>
      {child}
    </Link>;
  }
  if (pages < 2) return null;
  return <nav aria-label={hi ? 'लेख पृष्ठ' : 'Article pages'} className="mt-8 flex flex-wrap justify-center gap-1.5">
    {page > 1 && link(page - 1, <ChevronLeft size={18} />, hi ? 'पिछला' : 'Previous', 'prev')}
    {Array.from({ length: pages }, (_, i) => link(i + 1, i + 1, (hi ? 'पृष्ठ ' : 'Page ') + (i + 1)))}
    {page < pages && link(page + 1, <ChevronRight size={18} />, hi ? 'अगला' : 'Next', 'next')}
  </nav>;
}
