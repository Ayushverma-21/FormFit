import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ShieldCheck } from '../../components/common/icons';
import { categories, availableTools, searchTools } from './catalog';
import HomeHero from './HomeHero';
import ToolCard from './ToolCard';
import ToolPagination from './ToolPagination';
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
    <div className="mb-8 flex flex-wrap items-end justify-between gap-6"><div>{standalone ? <h1 className="text-3xl font-bold tracking-tight">{t('all')}</h1> : <h2 className="text-3xl font-bold tracking-tight">{t('toolsTitle')}</h2>}<p className="mt-3 max-w-xl text-ff-muted">{t('toolsIntro')}</p></div><div className="w-full sm:w-80"><Input id="tool-search" label={t('search')} type="search" placeholder={t('searchPlaceholder')} value={query} onChange={event => setQuery(event.target.value)} /></div></div>
     {standalone && <nav className="mb-5 flex flex-wrap gap-2">{['all',...categories].map(c=><Link key={c} className="ff-nav-link" aria-current={(category||'all')===c?'page':undefined} to={c==='all'?'/all-tools':'/all-tools?category='+c}>{t(c)}</Link>)}</nav>}
    <div className="ff-tool-grid"  ref={grid}>
      {tools.slice(start, start + pageSize).map(tool => <ToolCard key={tool.slug} tool={tool} />)}
    </div>
    {!tools.length && <p role="status" className="py-8">{t('empty')}</p>}
    {pages > 1 && <ToolPagination page={page} pages={pages} />}
  </section>;
}

export function HomePage() {
  const { t } = useTranslation('foundation');
  useDocumentHead({ title: 'FormFit', description: t('intro') });
  return <>
    <HomeHero />
    <ToolDirectory />
    <HomeSections />
    <section id="approach" className="mx-auto max-w-7xl px-4 pb-14 sm:px-6"><div data-gsap-reveal data-gsap-hover className="ff-card p-7 sm:p-10"><ShieldCheck size={30} className="mb-5 text-ff-link" /><h2 className="text-3xl font-bold">{t('approachTitle')}</h2><p className="mt-4 max-w-3xl leading-7 text-ff-muted">{t('approachBody')}</p><p className="mt-3 text-sm text-ff-muted">{t('approachNote')}</p></div></section>
    <section className="mx-auto max-w-3xl px-4 pb-16 sm:px-6"><div className="mb-6 flex flex-wrap items-end justify-between gap-3"><h2 className="text-3xl font-bold">{t('faq')}</h2><Link to="/faq" className="text-sm font-semibold text-ff-link hover:underline">{t('viewAllFaqs')}</Link></div><div className="space-y-3">{t('faqs', { returnObjects: true }).map(([question, answer]) => <details key={question} className="ff-card p-5"><summary className="cursor-pointer font-semibold">{question}</summary><p className="mt-3 leading-7 text-ff-muted">{answer}</p></details>)}</div></section>
  </>;
}

export function ComingSoonPage({ tool }) {
  const { t } = useTranslation('foundation');
  const title = tool.size ? t('sizeToolTitle', { size: tool.size }) : t(`${tool.slug}.0`);
  useDocumentHead({ title: `${title} — ${t('soon')} | FormFit`, description: t('soonBody'), canonicalPath: `/${tool.slug}` });
  return <section className="mx-auto max-w-3xl px-4 py-20"><p className="mb-4 font-medium text-ff-link">{t('soon')}</p><h1 className="text-4xl font-bold">{title}</h1><p className="my-6 text-lg leading-8 text-ff-muted">{t('soonBody')}</p><Link className="ff-btn-primary" to="/all-tools">{t('back')}</Link></section>;
}

export function InfoPage() {
  const { t } = useTranslation('foundation');
  const { pathname } = useLocation();
  const privacy = pathname === '/privacy';
  useDocumentHead({ title: `${t(privacy ? 'privacy' : 'about')} | FormFit`, description: t('disclaimer'), canonicalPath: pathname });
  return <section className="mx-auto max-w-3xl px-4 py-16"><h1 className="text-3xl font-bold">{t(privacy ? 'privacy' : 'about')}</h1><p className="mt-6 leading-8">{t(privacy ? 'approachNote' : 'intro')}</p><p className="mt-4 leading-8">{t(privacy ? 'faqs.3.1' : 'disclaimer')}</p><p className="mt-4 leading-8">{t('notice')}</p></section>;
}
