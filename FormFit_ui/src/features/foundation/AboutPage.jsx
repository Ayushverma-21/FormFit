import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import * as Icons from '../../components/common/icons';
import useDocumentHead from '../../hooks/useDocumentHead';
import { aboutCopy } from './content/aboutContent';
import { foundationTools } from './catalog';

const { ArrowRight, BookOpen, ShieldCheck } = Icons;

export default function AboutPage() {
  const { t, i18n } = useTranslation('foundation');
  const lang = i18n.resolvedLanguage === 'hi' ? 'hi' : 'en';
  const copy = aboutCopy[lang];
  useDocumentHead({
    title: `${t('about')} | FormFit`,
    description: copy.metaDescription,
    canonicalPath: '/about',
  });

  const comingSoon = foundationTools.filter(tool => tool.status === 'coming-soon');

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <header data-gsap-reveal className="relative overflow-hidden rounded-[2rem] border border-indigo-100 bg-gradient-to-br from-[#EEF1FF] via-white to-[#E7ECFF] px-6 py-10 dark:border-ff-accent-border dark:from-ff-card dark:via-ff-card dark:to-ff-card sm:px-10 sm:py-14">
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-indigo-400/20 blur-3xl dark:bg-transparent" />
        <div className="relative max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-700 dark:text-ff-accent">{copy.eyebrow}</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#141D4A] dark:text-ff-heading sm:text-4xl lg:text-[2.6rem] lg:leading-tight">{copy.heading}</h1>
          <p className="mt-5 text-base leading-8 text-[#3F4A78] dark:text-ff-heading sm:text-lg">{copy.intro}</p>
          <p className="mt-6 inline-flex items-start gap-2 rounded-full bg-white/80 px-4 py-2 text-xs font-medium leading-5 text-[#34407A] ring-1 ring-white/90 backdrop-blur dark:bg-ff-card dark:text-ff-accent dark:ring-ff-border">
            <ShieldCheck size={16} className="mt-0.5 shrink-0 text-[#4F5BD5] dark:text-ff-accent" aria-hidden="true" />
            {copy.localBadge}
          </p>
        </div>
      </header>

      <section aria-labelledby="about-mission" className="mt-14 grid gap-8 lg:grid-cols-[1.4fr_0.9fr] lg:items-start">
        <div data-gsap-reveal>
          <h2 id="about-mission" className="text-2xl font-bold tracking-tight sm:text-3xl">{copy.missionTitle}</h2>
          <div className="mt-4 space-y-4 text-base leading-8 text-slate-600 dark:text-ff-heading">
            {copy.missionBody.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          </div>
        </div>
        <aside aria-labelledby="about-glance" className="ff-card p-6">
          <h2 id="about-glance" className="text-lg font-bold">{copy.glanceTitle}</h2>
          <dl className="mt-4 space-y-4">
            {copy.glanceItems.map(([term, detail]) => (
              <div key={term} className="border-l-2 border-indigo-200 pl-4 dark:border-ff-accent-border">
                <dt className="text-sm font-semibold text-[#141D4A] dark:text-ff-heading">{term}</dt>
                <dd className="mt-1 text-sm leading-6 text-slate-600 dark:text-ff-heading">{detail}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </section>

      <section aria-labelledby="about-principles" className="mt-16">
        <h2 id="about-principles" className="text-2xl font-bold tracking-tight sm:text-3xl">{copy.principlesTitle}</h2>
        <ul className="mt-6 grid gap-5 sm:grid-cols-2">
          {copy.principles.map(principle => {
            const Icon = Icons[principle.icon] || Icons.ShieldCheck;
            return (
              <li key={principle.title} className="ff-card p-6">
                <span className="inline-flex rounded-xl bg-indigo-50 p-2.5 text-indigo-600 dark:bg-ff-accent-bg dark:text-ff-accent">
                  <Icon size={22} aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-semibold">{principle.title}</h3>
                <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-ff-heading">{principle.body}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="about-how" className="mt-16">
        <h2 id="about-how" className="text-2xl font-bold tracking-tight sm:text-3xl">{copy.howTitle}</h2>
        <p className="mt-3 max-w-3xl leading-7 text-slate-600 dark:text-ff-heading">{copy.howIntro}</p>
        <ol className="mt-6 grid gap-5 md:grid-cols-3">
          {copy.howSteps.map((step, index) => (
            <li key={step.title} className="ff-card p-6">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#4F5BD5] text-sm font-bold text-white">{index + 1}</span>
              <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-ff-heading">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="about-available" className="mt-16">
        <h2 id="about-available" className="text-2xl font-bold tracking-tight sm:text-3xl">{copy.availableTitle}</h2>
        <p className="mt-3 max-w-3xl leading-7 text-slate-600 dark:text-ff-heading">{copy.availableIntro}</p>
        <ul className="mt-6 grid gap-5 lg:grid-cols-3">
          {copy.availableGroups.map(group => {
            const Icon = Icons[group.icon] || BookOpen;
            return (
              <li key={group.title} className="ff-card flex h-full flex-col p-6">
                <span className="inline-flex w-fit rounded-xl bg-blue-50 p-2.5 text-blue-600 dark:bg-ff-info-bg dark:text-ff-link">
                  <Icon size={22} aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-semibold">{group.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-7 text-slate-600 dark:text-ff-heading">{group.body}</p>
                <Link to={group.to} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline dark:text-ff-link">
                  {group.link} <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section data-gsap-reveal data-gsap-hover aria-labelledby="about-planned" className="mt-16 rounded-2xl border border-slate-200 bg-white p-6 dark:border-ff-border dark:bg-ff-card sm:p-8">
        <h2 id="about-planned" className="text-2xl font-bold tracking-tight">{copy.plannedTitle}</h2>
        <p className="mt-3 max-w-4xl leading-7 text-slate-600 dark:text-ff-heading">{copy.plannedBody}</p>
        <ul className="mt-5 flex flex-wrap gap-2.5">
          {comingSoon.map(tool => (
            <li key={tool.slug}>
              <Link to={`/${tool.slug}`} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:border-indigo-300 hover:text-indigo-700 dark:border-ff-border dark:bg-ff-card dark:text-ff-heading dark:hover:border-ff-accent dark:hover:text-ff-link">
                {t(`${tool.slug}.0`)}
                <span className="rounded-md bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-semibold uppercase leading-none tracking-wide text-slate-600 dark:bg-ff-hover dark:text-ff-heading">{copy.plannedBadge}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="about-trust" className="mt-16 grid gap-8 lg:grid-cols-[1.25fr_0.75fr]">
        <div data-gsap-reveal>
          <h2 id="about-trust" className="text-2xl font-bold tracking-tight sm:text-3xl">{copy.trustTitle}</h2>
          <div className="mt-4 space-y-4 leading-8 text-slate-600 dark:text-ff-heading">
            {copy.trustBody.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          </div>
        </div>
        <nav aria-label={copy.trustTitle} className="ff-card p-6">
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
            {copy.trustLinks.map(([to, label]) => (
              <li key={to}>
                <Link to={to} className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#34407A] transition-colors hover:bg-indigo-50 hover:text-indigo-700 dark:text-ff-heading dark:hover:bg-ff-hover dark:hover:text-ff-link">
                  {label}
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      <section data-gsap-reveal className="mt-16 overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#4F5BD5] via-[#5B67E0] to-[#7C83F2] px-6 py-10 text-white sm:px-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{copy.ctaTitle}</h2>
            <p className="mt-3 leading-7 text-white/85">{copy.ctaBody}</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link to="/all-tools" className="inline-flex items-center gap-2 rounded-xl bg-white dark:bg-ff-card px-4 py-2.5 text-sm font-semibold text-[#3542C4] shadow-sm transition-colors hover:bg-indigo-50 dark:text-ff-link dark:hover:bg-ff-hover">
              {copy.ctaTools} <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link to="/articles" className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10">
              <BookOpen size={16} aria-hidden="true" /> {copy.ctaArticles}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
