import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';
import ToolCard from './ToolCard';
import BlogCard from './BlogCard';
import { fileSizeTools } from './catalog';
import { articles } from './content/articlesContent';
import ConnectSection from './ConnectSection';

const homeArticleBySlug = new Map(articles.map(article => [article.slug, article]));

export default function HomeSections() {
  const { t, i18n } = useTranslation('foundation');
  const lang = i18n.resolvedLanguage === 'hi' ? 'hi' : 'en';
  const featuredArticles = ['compress-image-to-exact-kb', 'exam-photo-signature-checklist', 'merge-split-organize-pdf']
    .map(slug => homeArticleBySlug.get(slug))
    .filter(Boolean);

  return (
    <div className="mx-auto max-w-7xl space-y-14 px-4 pb-14 sm:px-6">
      <section aria-labelledby="size-tools-title">
        <h2 id="size-tools-title" className="text-2xl font-bold tracking-tight sm:text-3xl">{t('sizeTitle')}</h2>
        <p className="mt-2.5 max-w-3xl text-slate-600 dark:text-ff-heading">{t('sizeIntro')}</p>
        <ul className="ff-tool-grid mt-5">
          {fileSizeTools.map(tool => <li key={tool.slug}><ToolCard tool={tool} /></li>)}
        </ul>
      </section>

      <section aria-labelledby="how-title" className="rounded-3xl border border-slate-200/80 bg-slate-50/80 p-6 dark:border-ff-border dark:bg-ff-card/60 sm:p-9">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="how-title" className="text-2xl font-bold tracking-tight sm:text-3xl">{t('howTitle')}</h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-ff-heading">{t('howNote')}</p>
          </div>
        </div>
        <ol className="grid gap-6 md:grid-cols-3 md:gap-8">
          {t('steps', { returnObjects: true }).map(([title, body], index) => (
            <li key={title} className="flex flex-col">
              <span className="text-sm font-bold tabular-nums tracking-wide text-blue-600 dark:text-ff-link">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-2.5 text-lg font-semibold tracking-tight text-slate-900 dark:text-ff-heading">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-ff-heading">{body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="exam-overview" className="ff-card rounded-2xl border-slate-200/90 p-6 shadow-none dark:border-ff-border sm:p-8">
        <h2 id="exam-overview" className="text-2xl font-bold tracking-tight">{t('exam')}</h2>
        <p className="mt-2.5 max-w-3xl text-slate-600 dark:text-ff-heading">{t('examPreview')}</p>
        <ul className="mt-5 flex flex-wrap gap-2.5">
          {['SSC', 'RRB', 'UPSC', 'IBPS / SBI', 'JEE / NEET / CUET', 'UP Police'].map(name => (
            <li key={name} className="rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 text-sm font-medium text-slate-700 dark:border-ff-border dark:bg-ff-card dark:text-ff-heading">
              {name}
            </li>
          ))}
        </ul>
        <h3 className="mt-6 text-sm font-semibold text-slate-900 dark:text-ff-heading">{t('verifiedTitle')}</h3>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-ff-heading">{t('verifiedEmpty')}</p>
        <Link to="/exam-photo-signature" className="ff-btn-secondary mt-5">{t('exam-photo-signature.0')}</Link>
      </section>

      <section aria-labelledby="why-title">
        <h2 id="why-title" className="text-2xl font-bold tracking-tight sm:text-3xl">{t('whyTitle')}</h2>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2">
          {t('benefits', { returnObjects: true }).map(([title, body], index) => (
            <li key={title} className="ff-card rounded-2xl border-slate-200/90 p-6 shadow-none dark:border-ff-border">
              <span className="text-xs font-bold tabular-nums tracking-wider text-blue-600 dark:text-ff-link">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-2 text-lg font-semibold text-slate-900 dark:text-ff-heading">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-ff-heading">{body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="guides-title">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="guides-title" className="text-2xl font-bold tracking-tight sm:text-3xl">{t('articles')}</h2>
            <p className="mt-2 max-w-2xl text-slate-600 dark:text-ff-heading">{t('articlesIntro')}</p>
          </div>
          <Link to="/articles" className="ff-btn-secondary">{t('allArticles')}<ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
        <ul className="ff-blog-grid mt-6">
          {featuredArticles.map(article => (
            <li key={article.slug}><BlogCard article={article} lang={lang} /></li>
          ))}
        </ul>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link to="/faq" className="ff-btn-secondary">{t('viewAllFaqs')}</Link>
          <Link to="/about" className="ff-btn-secondary">{t('about')}</Link>
        </div>
      </section>

      <div id="contact"><ConnectSection home /></div>
    </div>
  );
}
