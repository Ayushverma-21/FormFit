import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import * as Icons from '../../components/common/icons';
import useDocumentHead from '../../hooks/useDocumentHead';
import ConnectSection from './ConnectSection';
import { contactCopy } from './content/contactContent';

const { ArrowRight, Info, LifeBuoy, ShieldCheck } = Icons;

export default function ContactPage() {
  const { i18n } = useTranslation('foundation');
  const lang = i18n.resolvedLanguage === 'hi' ? 'hi' : 'en';
  const copy = contactCopy[lang];

  useDocumentHead({
    title: `${copy.metaTitle} | FormFit`,
    description: copy.metaDescription,
    canonicalPath: '/contact',
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <ConnectSection />

      <section aria-labelledby="contact-help" className="mt-16">
        <h2 id="contact-help" className="text-2xl font-bold tracking-tight sm:text-3xl">{copy.helpTitle}</h2>
        <p className="mt-3 max-w-3xl leading-7 text-slate-600 dark:text-ff-heading">{copy.helpIntro}</p>
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {copy.helpCards.map(card => {
            const Icon = Icons[card.icon] || Info;
            return (
              <li key={card.to} className="ff-card flex h-full flex-col p-6">
                <span className="inline-flex w-fit rounded-xl bg-blue-50 p-2.5 text-blue-600 dark:bg-ff-info-bg dark:text-ff-link">
                  <Icon size={22} aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-semibold">{card.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-7 text-slate-600 dark:text-ff-heading">{card.body}</p>
                <Link to={card.to} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline dark:text-ff-link">
                  {card.link} <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="contact-report" className="mt-16 grid gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:items-start">
        <div data-gsap-reveal className="ff-card p-6 sm:p-8">
          <h2 id="contact-report" className="text-2xl font-bold tracking-tight sm:text-3xl">{copy.reportTitle}</h2>
          <p className="mt-3 leading-7 text-slate-600 dark:text-ff-heading">{copy.reportIntro}</p>
          <ul className="mt-5 list-disc space-y-2.5 pl-5 leading-7 text-slate-700 dark:text-ff-heading">
            {copy.reportItems.map(item => <li key={item}>{item}</li>)}
          </ul>
          <p className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-600 dark:border-ff-border dark:bg-ff-card/60 dark:text-ff-heading">
            {copy.reportNote}
          </p>
        </div>
        <aside data-gsap-reveal className="ff-card p-6 sm:p-8 lg:sticky lg:top-24">
          <span className="inline-flex rounded-xl bg-indigo-50 p-2.5 text-indigo-600 dark:bg-ff-accent-bg dark:text-ff-accent">
            <ShieldCheck size={24} aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-xl font-bold tracking-tight sm:text-2xl">{copy.privacyTitle}</h2>
          <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-ff-heading">{copy.privacyBody}</p>
          <Link to="/privacy" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline dark:text-ff-link">
            {copy.privacyLink} <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </aside>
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
            <Link to="/faq" className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10">
              <LifeBuoy size={16} aria-hidden="true" /> {copy.ctaFaq}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
