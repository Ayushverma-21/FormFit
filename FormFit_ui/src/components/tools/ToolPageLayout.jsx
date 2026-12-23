import { Link } from 'react-router-dom';
import Breadcrumbs from '../common/Breadcrumbs';
import useDocumentHead from '../../hooks/useDocumentHead';
import { useTranslation } from 'react-i18next';
import { availableTools, toolName } from '../../features/foundation/catalog';

export default function ToolPageLayout({
  title,
  metaTitle,
  description,
  canonicalPath,
  breadcrumbLabel,
  categoryLabel = 'Tools',
  categoryPath = '/all-tools',
  instructions = [],
  examples = [],
  faqs = [],
  relatedSlugs = [],
  children,
}) {
  useDocumentHead({
    title: metaTitle || `${title} – FormFit`,
    description,
    canonicalPath,
  });

  const { t, i18n } = useTranslation('foundation');
  const hi = i18n.resolvedLanguage === 'hi';
  const tool = availableTools.find(item => item.route === canonicalPath);
  const steps = instructions.length || !tool ? instructions : [
    hi ? 'फ़ाइल चुनें या यहाँ खींचें।' : 'Choose or drop a file in one of these formats — ' + tool.formats.join(', '),
    hi ? t(tool.slug + '.1') : tool.description,
    hi ? 'परिणाम जाँचें और डाउनलोड करें।' : 'Check the result before downloading.',
  ];
  const questions = faqs.length || !tool ? faqs : [{
    q: hi ? 'कौन सी फ़ाइलें चुन सकते हैं?' : 'Which input formats can I use?',
    a: tool.formats.join(', '),
  }, {
    q: hi ? 'क्या मेरी फ़ाइल अपलोड होती है?' : 'Where is my file processed?',
    a: t('footerLocal'),
  }];
  const relatedTools = availableTools.filter(item => item !== tool && (relatedSlugs.includes(item.slug) || item.category === tool?.category))
    .sort((a,b) => Number(relatedSlugs.includes(b.slug)) - Number(relatedSlugs.includes(a.slug))).slice(0,4);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { label: tool ? t(tool.category) : categoryLabel, to: tool ? '/' + tool.category + '-tools' : categoryPath },
          { label: breadcrumbLabel || title },
        ]}
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0">
          <header className="mb-6">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-ff-heading sm:text-3xl">
              {title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-ff-muted sm:text-base">
              {description}
            </p>
          </header>

          {/* Interactive Tool Workspace */}
          <div>{children}</div>


          {/* Instructions & Examples */}
          {(steps.length > 0 || examples.length > 0) && (
            <section className="mt-10 grid gap-6 md:grid-cols-2">
              {steps.length > 0 && (
                <div className="ff-card p-6">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-ff-heading">
                    {hi ? 'कैसे उपयोग करें' : 'How to Use ' + title}
                  </h2>
                  <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-slate-600 dark:text-ff-heading">
                    {steps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                </div>
              )}

              {examples.length > 0 && (
                <div className="ff-card p-6">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-ff-heading">
                    Common Application Examples
                  </h2>
                  <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-ff-heading">
                    {examples.map((ex) => (
                      <li key={ex} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2563EB] dark:bg-ff-accent" />
                        <span>{ex}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}

          {/* FAQs */}
          {questions.length > 0 && (
            <section className="mt-10">
              <h2 className="text-xl font-bold text-slate-900 dark:text-ff-heading">
                {hi ? 'आम सवाल' : 'Frequently Asked Questions'}
              </h2>
              <div className="mt-4 space-y-3">
                {questions.map((item) => (
                  <details key={item.q} className="ff-card p-4">
                    <summary className="cursor-pointer list-none font-semibold text-slate-900 dark:text-ff-heading">
                      {item.q}
                    </summary>
                    <p className="mt-2 text-sm text-slate-600 dark:text-ff-muted">{item.a}</p>
                  </details>
                ))}
              </div>
            </section>
          )}

          {/* Internal links */}
          {relatedTools.length > 0 && (
            <section className="mt-10">
              <h2 className="text-lg font-bold text-slate-900 dark:text-ff-heading">
                {hi ? 'संबंधित टूल' : 'Related Tools'}
              </h2>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {relatedTools.map((rel) => (
                  <Link
                    key={rel.slug}
                    to={rel.route}
                    className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-[#2563EB] hover:text-[#2563EB] dark:hover:border-ff-accent dark:hover:text-ff-link dark:border-ff-border dark:bg-ff-card dark:text-ff-heading"
                  >
                    {toolName(rel,t)}
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Desktop Sidebar */}
        <aside className="hidden space-y-6 lg:block">
          <div className="ff-card p-5">
            <h3 className="text-sm font-bold text-slate-900 dark:text-ff-heading">
              {hi ? 'गोपनीयता' : 'Privacy'}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-ff-muted">
              {t('footerLocal')}
            </p>
            <Link
              to="/exam-tools"
              className="mt-4 inline-block text-xs font-semibold text-blue-700 hover:underline dark:text-ff-link"
            >
              {t('exam')} →
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
