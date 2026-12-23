import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Check, ScanLine, ShieldCheck } from '../../components/common/icons';
import { Input } from '../../components/common/FoundationUI';

export default function HomeHero() {
  const { t } = useTranslation('foundation');
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  return <section className="border-b border-slate-200 bg-white dark:border-ff-border dark:bg-ff-card">
    <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.35fr_0.65fr]">
      <div className="min-w-0">
        <p data-gsap-reveal className="mb-5 text-sm font-semibold text-blue-700 dark:text-ff-link">{t('badge')}</p>
        <h1 data-gsap-reveal className="max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-[3.4rem]">{t('heading')}</h1>
        <p data-gsap-reveal className="mt-6 max-w-2xl text-lg leading-8 text-slate-600 dark:text-ff-heading">{t('intro')}</p>
        <form data-gsap-reveal role="search" aria-label={t('heroSearch')} className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-end" onSubmit={event => {
          event.preventDefault();
          navigate(`/all-tools${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`);
        }}>
          <div className="min-w-0 flex-1"><Input id="hero-search" label={t('heroSearch')} type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={t('searchPlaceholder')} /></div>
          <button className="ff-btn-primary shrink-0" type="submit">{t('searchSubmit')}</button>
        </form>
        <div data-gsap-reveal className="mt-6 flex flex-wrap gap-3">
          <Link to="/photo-resizer" className="ff-btn-primary">{t('resizePhoto')}</Link>
          <Link to="/signature-resizer" className="ff-btn-secondary">{t('resizeSignature')}</Link>
          <Link to="/all-tools" className="ff-btn-secondary">{t('browseAll')}</Link>
        </div>
        <p data-gsap-reveal className="mt-4 text-sm text-slate-600 dark:text-ff-heading">{t('notice')}</p>
        <div data-gsap-reveal className="mt-5 flex flex-wrap gap-x-5 gap-y-3 text-sm text-slate-600 dark:text-ff-heading">{['free', 'account', 'private'].map(key => <span key={key} className="inline-flex items-center gap-2"><Check size={17} aria-hidden="true" className="shrink-0 text-green-600 dark:text-ff-success" />{t(key)}</span>)}</div>
      </div>
      <aside data-gsap-reveal data-gsap-hover className="rounded-2xl border border-blue-100 bg-slate-50 p-7 dark:border-ff-border dark:bg-ff-card">
        <div data-gsap-float className="mb-7 flex h-14 w-14 items-center justify-center rounded-xl bg-blue-600 text-white dark:bg-ff-button"><ScanLine size={30} aria-hidden="true" /></div>
        <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-blue-700 dark:text-ff-link">{t('available')}</p>
        <h2 className="text-2xl font-bold">{t('approachTitle')}</h2>
        <p className="mt-4 leading-7 text-slate-600 dark:text-ff-heading">{t('approachBody')}</p>
        <div className="mt-6 border-t border-slate-200 pt-5 text-sm dark:border-ff-border"><ShieldCheck aria-hidden="true" className="mr-2 inline text-blue-600 dark:text-ff-link" size={20} />{t('approachNote')}</div>
      </aside>
    </div>
  </section>;
}
