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
      <header data-gsap-reveal className="rounded-2xl border border-ff-border bg-ff-card px-6 py-10 sm:px-10 sm:py-14">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ff-link">{copy.eyebrow}</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-ff-heading sm:text-4xl lg:text-[2.6rem] lg:leading-tight">{copy.heading}</h1>
          <p className="mt-5 text-base leading-8 text-ff-muted sm:text-lg">{copy.intro}</p>
          <p className="mt-6 inline-flex items-start gap-2 rounded-full border border-ff-border bg-ff-bg px-4 py-2 text-xs font-medium leading-5 text-ff-heading">
            <ShieldCheck size={16} className="mt-0.5 shrink-0 text-ff-link" aria-hidden="true" />
            {copy.localBadge}
          </p>
        </div>
      </header>

      <section aria-labelledby="about-mission" className="mt-14 grid gap-8 lg:grid-cols-[1.4fr_0.9fr] lg:items-start">
        <div data-gsap-reveal>
          <h2 id="about-mission" className="text-2xl font-bold tracking-tight sm:text-3xl">{copy.missionTitle}</h2>
          <div className="mt-4 space-y-4 text-base leading-8 text-ff-muted">
            {copy.missionBody.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          </div>
        </div>
        <aside aria-labelledby="about-glance" className="ff-card p-6">
          <h2 id="about-glance" className="text-lg font-bold">{copy.glanceTitle}</h2>
          <dl className="mt-4 space-y-4">
            {copy.glanceItems.map(([term, detail]) => (
              <div key={term} className="border-l-2 border-ff-divider pl-4">
                <dt className="text-sm font-semibold text-ff-heading">{term}</dt>
                <dd className="mt-1 text-sm leading-6 text-ff-muted">{detail}</dd>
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
                <span className="inline-flex rounded-xl bg-ff-accent-bg p-2.5 text-ff-link">
                  <Icon size={22} aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-semibold">{principle.title}</h3>
                <p className="mt-2 text-sm leading-7 text-ff-muted">{principle.body}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="about-how" className="mt-16">
        <h2 id="about-how" className="text-2xl font-bold tracking-tight sm:text-3xl">{copy.howTitle}</h2>
        <p className="mt-3 max-w-3xl leading-7 text-ff-muted">{copy.howIntro}</p>
        <ol className="mt-6 grid gap-5 md:grid-cols-3">
          {copy.howSteps.map((step, index) => (
            <li key={step.title} className="ff-card p-6">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-ff-button text-sm font-bold text-ff-button-ink">{index + 1}</span>
              <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-7 text-ff-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="about-available" className="mt-16">
        <h2 id="about-available" className="text-2xl font-bold tracking-tight sm:text-3xl">{copy.availableTitle}</h2>
        <p className="mt-3 max-w-3xl leading-7 text-ff-muted">{copy.availableIntro}</p>
        <ul className="mt-6 grid gap-5 lg:grid-cols-3">
          {copy.availableGroups.map(group => {
            const Icon = Icons[group.icon] || BookOpen;
            return (
              <li key={group.title} className="ff-card flex h-full flex-col p-6">
                <span className="inline-flex w-fit rounded-xl bg-ff-info-bg p-2.5 text-ff-link">
                  <Icon size={22} aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-semibold">{group.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-7 text-ff-muted">{group.body}</p>
                <Link to={group.to} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ff-link hover:underline">
                  {group.link} <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section data-gsap-reveal data-gsap-hover aria-labelledby="about-planned" className="ff-card mt-16 p-6 sm:p-8">
        <h2 id="about-planned" className="text-2xl font-bold tracking-tight">{copy.plannedTitle}</h2>
        <p className="mt-3 max-w-4xl leading-7 text-ff-muted">{copy.plannedBody}</p>
        <ul className="mt-5 flex flex-wrap gap-2.5">
          {comingSoon.map(tool => (
            <li key={tool.slug}>
              <Link to={`/${tool.slug}`} className="inline-flex items-center gap-2 rounded-full border border-ff-outline-border bg-ff-bg px-3.5 py-1.5 text-sm font-medium text-ff-heading transition-colors hover:border-ff-border-hover hover:text-ff-link">
                {t(`${tool.slug}.0`)}
                <span className="rounded-md bg-ff-hover px-1.5 py-0.5 text-[10px] font-semibold uppercase leading-none tracking-wide text-ff-heading">{copy.plannedBadge}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="about-trust" className="mt-16 grid gap-8 lg:grid-cols-[1.25fr_0.75fr]">
        <div data-gsap-reveal>
          <h2 id="about-trust" className="text-2xl font-bold tracking-tight sm:text-3xl">{copy.trustTitle}</h2>
          <div className="mt-4 space-y-4 leading-8 text-ff-muted">
            {copy.trustBody.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          </div>
        </div>
        <nav aria-label={copy.trustTitle} className="ff-card p-6">
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
            {copy.trustLinks.map(([to, label]) => (
              <li key={to}>
                <Link to={to} className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ff-heading transition-colors hover:bg-ff-hover hover:text-ff-link">
                  {label}
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      <section data-gsap-reveal className="ff-card mt-16 px-6 py-10 sm:px-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{copy.ctaTitle}</h2>
            <p className="mt-3 leading-7 text-ff-muted">{copy.ctaBody}</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link to="/all-tools" className="ff-btn-primary">
              {copy.ctaTools} <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link to="/articles" className="ff-btn-secondary">
              <BookOpen size={16} aria-hidden="true" /> {copy.ctaArticles}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
