import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Check, ScanLine, ShieldCheck } from '../../components/common/icons';
import { Input } from '../../components/common/FoundationUI';
import { availableTools } from './catalog';

export default function HomeHero() {
  const { t } = useTranslation('foundation');
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const scanner = availableTools.find(tool => tool.slug === 'document-scanner');
  return <section className="border-b border-ff-divider bg-ff-card">
    <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.35fr_0.65fr]">
      <div className="min-w-0">
        <p data-gsap-reveal className="mb-5 text-sm font-semibold text-ff-link">{t('badge')}</p>
        <h1 data-gsap-reveal className="max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-[3.4rem]">{t('heading')}</h1>
        <p data-gsap-reveal className="mt-6 max-w-2xl text-lg leading-8 text-ff-muted">{t('intro')}</p>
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
          {scanner && <Link to={scanner.route} className="ff-btn-secondary">{t(scanner.slug + '.0')}</Link>}
          <Link to="/all-tools" className="ff-btn-secondary">{t('browseAll')}</Link>
        </div>
        <p data-gsap-reveal className="mt-4 text-sm text-ff-muted">{t('notice')}</p>
        <div data-gsap-reveal className="mt-5 flex flex-wrap gap-x-5 gap-y-3 text-sm text-ff-muted">{['free', 'account', 'private'].map(key => <span key={key} className="inline-flex items-center gap-2"><Check size={17} aria-hidden="true" className="shrink-0 text-ff-success" />{t(key)}</span>)}</div>
      </div>
      <aside data-gsap-reveal data-gsap-hover className="rounded-2xl border border-ff-border bg-ff-bg p-7">
        <div data-gsap-float className="mb-7 flex h-14 w-14 items-center justify-center rounded-xl bg-ff-button text-ff-button-ink"><ScanLine size={30} aria-hidden="true" /></div>
        <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-ff-link">{t('available')}</p>
        <h2 className="text-2xl font-bold">{t('approachTitle')}</h2>
        <p className="mt-4 leading-7 text-ff-muted">{t('approachBody')}</p>
        <div className="mt-6 border-t border-ff-divider pt-5 text-sm"><ShieldCheck aria-hidden="true" className="mr-2 inline text-ff-link" size={20} />{t('approachNote')}</div>
      </aside>
    </div>
  </section>;
}
