import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ShieldCheck } from 'lucide-react';
import ExamCategorySection from '../../components/exams/ExamCategorySection';
import ToolCard from './ToolCard';
import Breadcrumbs from '../../components/common/Breadcrumbs';
import { groupedTools, groups } from './catalog';
import { articles } from './content/articlesContent';
import { pageMetadata } from '../../utils/seoPages';
import useDocumentHead from '../../hooks/useDocumentHead';

export default function CategoryDirectory({ category }) {
  const { t, i18n } = useTranslation('foundation');
  const lang = i18n.resolvedLanguage === 'hi' ? 'hi' : 'en';
  const hi = lang === 'hi';
  const sections = groupedTools(category);
  const count = sections.reduce((n,group) => n + group.tools.length,0);
  const path = '/' + category + '-tools';
  const meta = pageMetadata(path,lang);
  useDocumentHead({ ...meta, canonicalPath:path });
  const label = key => groups[key][Number(hi)];
  const guides = articles.filter(article => category === 'image' ? ['images', 'compression'].includes(article.category) : article.category === category);
  return <div className="ff-directory mx-auto max-w-7xl px-4 py-7 sm:px-6">
    <Breadcrumbs items={[{label:t('all'),to:'/all-tools'},{label:t(category)}]} />
    <div className="flex flex-wrap items-center gap-3">
      <h1 className="text-3xl font-bold tracking-tight">{t(category)}</h1>
      <span className="rounded-full bg-violet-100 px-3 py-1 text-sm font-semibold text-indigo-800 dark:bg-ff-accent-bg dark:text-ff-accent">{count} {hi ? 'उपलब्ध टूल' : 'available tools'}</span>
    </div>
    <p className="mt-3 max-w-2xl">{meta.description}</p>
    <p className="mt-2 flex items-center gap-2 text-sm text-slate-600 dark:text-ff-heading"><ShieldCheck size={16} />{t('footerLocal')}</p>
    <nav aria-label={t(category)} className="mt-5 flex flex-wrap gap-2">
      {sections.map(({key}) => <a key={key} href={'#' + key} className="ff-nav-link bg-indigo-50 dark:bg-ff-card"
        onClick={e => {
          e.preventDefault();
          const target = document.getElementById(key);
          target.focus({preventScroll:true});
          target.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
        }}>{label(key)}</a>)}
    </nav>
    {sections.map(({key,tools}) => <section key={key} id={key} tabIndex={-1} className="mt-8 scroll-mt-20">
      <h2 className="mb-3 text-xl font-bold">{label(key)}</h2>
      <div className="ff-tool-grid">{tools.map(tool => <ToolCard key={tool.id} tool={tool} />)}</div>
    </section>)}
    {category === 'exam' && <div className="mt-9"><ExamCategorySection /></div>}
    <section className="mt-8"><h2 className="mb-3 text-xl font-bold">{hi ? 'संबंधित गाइड' : 'Related guides'}</h2>
      {category === 'exam' && <Link className="block py-2 underline" to="/exam-photo-resizer">{hi ? 'परीक्षा के आधिकारिक स्रोत' : 'Official examination sources'}</Link>}
      {guides.map(article => <Link key={article.slug} className="block py-2 underline" to={'/articles/' + article.slug}>{article.title[lang]}</Link>)}
    </section>
  </div>;
}
