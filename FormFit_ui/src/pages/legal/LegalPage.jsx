import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useDocumentHead from '../../hooks/useDocumentHead';
import { useCookieConsent } from '../../privacy/CookieConsentContext';
import { categoryNames } from '../../privacy/consent';
import { CONTACT_EMAIL } from '../../features/foundation/content/contactContent';
import { availableTools } from '../../features/foundation/catalog';
import PolicyText from './PolicyText';
import { legalContent } from './content';

export default function LegalPage() {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/+$/, '').toLowerCase();
  const { i18n, t } = useTranslation('foundation');
  const lang = i18n.resolvedLanguage === 'hi' ? 'hi' : 'en';
  const hi = lang === 'hi';
  const { config, openSettings } = useCookieConsent();
  const [title, paragraphs] = legalContent[path][lang];
  const published = config.policies[path.slice(1)];
  useDocumentHead({ title: title + ' | FormFit', description: paragraphs[0], canonicalPath: path });

  return <article className="mx-auto max-w-3xl px-4 py-12 sm:py-16">
    <h1 className="mb-4 text-3xl font-bold tracking-tight">{title}</h1>
    <p className="mb-7 text-sm text-ff-muted">
      {published ? (hi ? 'संस्करण ' : 'Version ') + published.number + (hi ? ' · लागू ' : ' · Effective ') + published.effective
        : hi ? 'साइट की मूल जानकारी। मालिक और कानूनी समीक्षा बाकी है।' : 'Site information pending owner and legal review.'}
    </p>
    {published && path==='/privacy' && <PolicyText text={paragraphs[0]}/>}
    <PolicyText text={published?.[lang] || paragraphs.join('\n')} />
    {path === '/privacy' && <details className="my-6 rounded-xl border border-ff-border p-4">
      <summary className="cursor-pointer font-semibold">{hi ? 'ब्राउज़र में काम करने वाले टूल' : 'Tools that process files in your browser'}</summary>
      <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
        {availableTools.map(tool =>
          <li key={tool.slug}><Link className="text-ff-link underline" to={'/' + tool.slug}>{tool.size ? t('sizeToolTitle', {size:tool.size}) : t(tool.slug + '.0')}</Link></li>)}
      </ul>
    </details>}
    {['/cookie-policy', '/data-retention'].includes(path) && <p className="mt-6 font-medium">
      {hi ? 'सहमति की अवधि ' + config.days + ' दिन है।' : 'Your consent choice lasts ' + config.days + ' days.'}
    </p>}
    {path === '/cookie-policy' && config.registry.map(entry => <section key={entry.name} className="mt-4 break-words">
      <h2 className="font-semibold">{entry.name}</h2><p>{entry[lang]} · {categoryNames[lang][entry.category]} · {entry.lifetime}</p>
    </section>)}
    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-ff-divider pt-6">
      <a className="break-all text-ff-link underline" href={'mailto:' + CONTACT_EMAIL}>{CONTACT_EMAIL}</a>
      <button onClick={openSettings} className="ff-btn-secondary">{t('cookieSettings')}</button>
    </div>
  </article>;
}
