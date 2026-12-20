import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ShieldCheck } from '../../components/common/icons';
import { availableTools, searchTools } from './catalog';
import HomeHero from './HomeHero';
import ToolCard from './ToolCard';
import ToolPagination from './ToolPagination';
import ApiStatus from './ApiStatus';
import HomeSections from './HomeSections';
import { Input } from '../../components/common/FoundationUI';
import useDocumentHead from '../../hooks/useDocumentHead';

const pageSize = 12;

export function ToolDirectory({ standalone = false }) {
  const { t } = useTranslation('foundation');
  const grid = useRef(null);
  const { hash } = useLocation();
  const [params, setParams] = useSearchParams();
  const query = params.get('q') || '';
  const setQuery = value => {
    const next = new URLSearchParams(params);
    next.delete('page');
    if (value) next.set('q', value); else next.delete('q');
    // Keep category filters and avoid a browser-history entry per keystroke.
    setParams(next, { replace: true });
  };
  const category = standalone ? params.get('category') : null;
  const pool = availableTools.filter(tool => standalone
    ? !category || tool.category === category || (category === 'image' && tool.category === 'exam')
    : !tool.size && !tool.hiddenFromHome);
  const tools = searchTools(query, t, query.trim() && !standalone ? availableTools : pool);
  const pages = Math.ceil(tools.length / pageSize);
  const requested = Number(params.get('page'));
  const page = Number.isSafeInteger(requested) && requested > 0 && pages ? Math.min(requested, pages) : 1;
  const start = (page - 1) * pageSize;
  const previousPage = useRef(page);
  useEffect(() => {
    const changed = page !== previousPage.current;
    previousPage.current = page;
    if (hash !== '#tools') return;
    // Keep the route and card hover transforms independent of pagination.
    if (!changed || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const tween = gsap.fromTo(grid.current, { opacity: 0.8, y: 4 }, {
      opacity: 1, y: 0, duration: 0.2, ease: 'power2.out', clearProps: 'opacity,transform',
    });
    return () => tween.revert();
  }, [hash, page]);

  return <section id="tools" tabIndex={-1} aria-label={t('all')} className="mx-auto max-w-7xl scroll-mt-16 px-4 py-14 sm:px-6">
    <div className="mb-8 flex flex-wrap items-end justify-between gap-6"><div>{standalone ? <h1 className="text-3xl font-bold tracking-tight">{t('all')}</h1> : <h2 className="text-3xl font-bold tracking-tight">{t('toolsTitle')}</h2>}<p className="mt-3 max-w-xl text-slate-600 dark:text-slate-400">{t('toolsIntro')}</p></div><div className="w-full sm:w-80"><Input id="tool-search" label={t('search')} type="search" placeholder={t('searchPlaceholder')} value={query} onChange={event => setQuery(event.target.value)} /></div></div>
    <div className="ff-tool-grid" ref={grid}>
      {tools.slice(start, start + pageSize).map(tool => <ToolCard key={tool.slug} tool={tool} />)}
    </div>
    {!tools.length && <p role="status" className="py-8">{t('empty')}</p>}
    {pages > 1 && <ToolPagination page={page} pages={pages} />}
  </section>;
}

export function HomePage() {
  const { t } = useTranslation('foundation');
  useDocumentHead({ title: `FormFit — ${t('heading')}`, description: t('intro') });
  return <>
    <HomeHero />
    <ToolDirectory />
    <HomeSections />
    <section id="approach" className="mx-auto max-w-7xl px-4 pb-14 sm:px-6"><div data-gsap-reveal data-gsap-hover className="rounded-2xl border border-slate-200 bg-white p-7 dark:border-slate-700 dark:bg-slate-900 sm:p-10"><ShieldCheck size={30} className="mb-5 text-blue-600 dark:text-blue-300" /><h2 className="text-3xl font-bold">{t('approachTitle')}</h2><p className="mt-4 max-w-3xl leading-7 text-slate-600 dark:text-slate-300">{t('approachBody')}</p><p className="mt-3 text-sm text-slate-500 dark:text-slate-400">{t('approachNote')}</p><ApiStatus /></div></section>
    <section className="mx-auto max-w-3xl px-4 pb-16 sm:px-6"><div className="mb-6 flex flex-wrap items-end justify-between gap-3"><h2 className="text-3xl font-bold">{t('faq')}</h2><Link to="/faq" className="text-sm font-semibold text-blue-700 hover:underline dark:text-blue-300">{t('viewAllFaqs')}</Link></div><div className="space-y-3">{t('faqs', { returnObjects: true }).map(([question, answer]) => <details key={question} className="ff-card p-5"><summary className="cursor-pointer font-semibold">{question}</summary><p className="mt-3 leading-7 text-slate-600 dark:text-slate-300">{answer}</p></details>)}</div></section>
  </>;
}

export function ComingSoonPage({ tool }) {
  const { t } = useTranslation('foundation');
  const title = tool.size ? t('sizeToolTitle', { size: tool.size }) : t(`${tool.slug}.0`);
  useDocumentHead({ title: `${title} — ${t('soon')} | FormFit`, description: t('soonBody'), canonicalPath: `/${tool.slug}` });
  return <section className="mx-auto max-w-3xl px-4 py-20"><p className="mb-4 font-medium text-blue-600 dark:text-blue-300">{t('soon')}</p><h1 className="text-4xl font-bold">{title}</h1><p className="my-6 text-lg leading-8 text-slate-600 dark:text-slate-300">{t('soonBody')}</p><Link className="ff-btn-primary" to="/all-tools">{t('back')}</Link></section>;
}

export function InfoPage() {
  const { t } = useTranslation('foundation');
  const { pathname } = useLocation();
  const privacy = pathname === '/privacy';
  useDocumentHead({ title: `${t(privacy ? 'privacy' : 'about')} | FormFit`, description: t('disclaimer'), canonicalPath: pathname });
  return <section className="mx-auto max-w-3xl px-4 py-16"><h1 className="text-3xl font-bold">{t(privacy ? 'privacy' : 'about')}</h1><p className="mt-6 leading-8">{t(privacy ? 'approachNote' : 'intro')}</p><p className="mt-4 leading-8">{t(privacy ? 'faqs.3.1' : 'disclaimer')}</p><p className="mt-4 leading-8">{t('notice')}</p></section>;
}
