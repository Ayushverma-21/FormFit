import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, BookOpen, LifeBuoy, Search } from '../../components/common/icons';
import useDocumentHead from '../../hooks/useDocumentHead';
import { faqCategories, faqPageCopy } from './content/faqContent';

export default function FAQPage() {
  const { t, i18n } = useTranslation('foundation');
  const lang = i18n.resolvedLanguage === 'hi' ? 'hi' : 'en';
  const pick = value => value?.[lang] ?? value?.en ?? '';
  const copy = faqPageCopy[lang];
  const [params, setParams] = useSearchParams();
  const query = params.get('q') || '';
  const category = params.get('category') || 'all';

  useDocumentHead({
    title: `${copy.heading} | FormFit`,
    description: t('faqDescription'),
    canonicalPath: '/faq',
  });

  const update = (key, value, emptyValue = '') => {
    const next = new URLSearchParams(params);
    if (!value || value === emptyValue) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const normalizedQuery = query.trim().toLowerCase();
  const groups = faqCategories
    .filter(group => category === 'all' || group.id === category)
    .map(group => ({
      ...group,
      questions: group.questions.filter(question => {
        if (!normalizedQuery) return true;
        return `${pick(question.q)} ${pick(question.a)}`.toLowerCase().includes(normalizedQuery);
      }),
    }))
    .filter(group => group.questions.length > 0);
  const count = groups.reduce((total, group) => total + group.questions.length, 0);

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <header data-gsap-reveal className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700 dark:text-ff-link">{copy.eyebrow}</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{copy.heading}</h1>
        <p className="mt-4 leading-7 text-slate-600 dark:text-ff-heading">{copy.intro}</p>
      </header>

      <div className="ff-card mt-8 space-y-4 p-4 sm:p-5">
        <label htmlFor="faq-search" className="block text-sm font-medium">
          <span className="mb-2 block">{copy.searchLabel}</span>
          <span className="relative block">
            <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-2.5 text-slate-400 dark:text-ff-muted" size={17} />
            <input
              id="faq-search"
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
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${category === 'all' ? 'bg-blue-600 text-white dark:bg-ff-button' : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-ff-border dark:bg-ff-card dark:text-ff-heading dark:hover:bg-ff-hover'}`}
          >
            {copy.all}
          </button>
          {faqCategories.map(group => (
            <button
              key={group.id}
              type="button"
              aria-pressed={category === group.id}
              onClick={() => update('category', group.id)}
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${category === group.id ? 'bg-blue-600 text-white dark:bg-ff-button' : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-ff-border dark:bg-ff-card dark:text-ff-heading dark:hover:bg-ff-hover'}`}
            >
              {pick(group.title)}
            </button>
          ))}
        </div>
      </div>

      <p role="status" className="mt-6 text-sm text-slate-600 dark:text-ff-heading">
        {(count === 1 ? copy.resultCountOne : copy.resultCount.replace('{{count}}', String(count)))}
      </p>

      {!count && (
        <div className="ff-card mt-4 p-6 text-sm leading-6 text-slate-600 dark:text-ff-heading">
          {copy.empty}
        </div>
      )}

      <div className="mt-6 space-y-10">
        {groups.map(group => (
          <section key={group.id} aria-labelledby={`faq-group-${group.id}`}>
            <h2 id={`faq-group-${group.id}`} className="text-xl font-bold tracking-tight">{pick(group.title)}</h2>
            <div className="mt-4 space-y-3">
              {group.questions.map(question => (
                <details key={question.id} className="ff-card p-5">
                  <summary className="cursor-pointer list-none pr-4 font-semibold marker:hidden">
                    {pick(question.q)}
                  </summary>
                  <div className="mt-3 space-y-3">
                    <p className="text-sm leading-7 text-slate-600 dark:text-ff-heading">{pick(question.a)}</p>
                    {question.links?.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {question.links.map(link => (
                          <Link
                            key={`${question.id}-${link.to}`}
                            to={link.to}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:border-blue-400 dark:border-ff-border dark:hover:border-ff-link dark:bg-ff-card dark:text-ff-link"
                          >
                            {pick(link.label)}
                            <ArrowRight size={13} aria-hidden="true" />
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>

      <aside className="ff-card mt-12 flex flex-col gap-5 p-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-2xl">
          <LifeBuoy aria-hidden="true" className="mb-3 text-blue-600 dark:text-ff-link" size={24} />
          <h2 className="text-xl font-bold">{copy.stillTitle}</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-ff-heading">{copy.stillBody}</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2 sm:flex-col">
          <Link to="/articles" className="ff-btn-primary">
            <BookOpen size={16} aria-hidden="true" /> {copy.articlesCta}
          </Link>
          <Link to="/about" className="ff-btn-secondary">{copy.aboutCta}</Link>
          <Link to="/contact" className="ff-btn-secondary">{copy.contactCta}</Link>
        </div>
      </aside>
    </div>
  );
}
