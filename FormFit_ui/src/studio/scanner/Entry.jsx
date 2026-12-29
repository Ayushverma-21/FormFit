import { lazy, Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ScanLine, Copy, ArrowLeft, Smartphone, ShieldCheck } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import useDocumentHead from '../../hooks/useDocumentHead';
import { isPhone } from './device';

const Mobile = lazy(() => import('../Scanner'));
export default function Entry({ tool }) {
  const { i18n, t } = useTranslation('foundation');
  const hi = i18n.resolvedLanguage === 'hi',
    s = (a, b) => (hi ? b : a);
  const title = t(tool.slug + '.0');
  useDocumentHead({
    title: title + ' | FormFit',
    canonicalPath: tool.route,
    description: t(tool.slug + '.1'),
  });
  const configured = import.meta.env.VITE_SITE_URL?.replace(/\/$/, '');
  const url =
    (configured && !/^http:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(configured)
      ? configured
      : 'https://form-fit-blue.vercel.app') + tool.route;
  const [message, update] = useState('');
  const phone = isPhone();
  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:py-10">
      <Link className="inline-flex items-center gap-2 text-sm font-semibold text-ff-link" to="/pdf-tools">
        <ArrowLeft size={16} />
        {s('Back to PDF Tools', 'PDF टूल पर वापस जाएँ')}
      </Link>
      {phone ? (
        <Suspense fallback={<p role="status">{s('Preparing scanner…', 'स्कैनर तैयार हो रहा है…')}</p>}>
          <Mobile hi={hi} title={title} />
        </Suspense>
      ) : (
        <section className="ff-card mt-5 grid items-center gap-8 p-5 sm:p-10 md:grid-cols-[1fr_16rem]">
          <div className="min-w-0 space-y-5">
            <div className="flex items-center gap-4">
              <span className="rounded-2xl bg-ff-accent-bg p-4 text-ff-link">
                <ScanLine size={36} />
              </span>
              <span className="rounded-full border border-ff-accent-border bg-ff-accent-bg px-3 py-1 text-sm font-semibold text-ff-link">
                {t('soon')}
              </span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-ff-heading sm:text-4xl">{title}</h1>
            <p className="max-w-md leading-7 text-ff-muted">
              {s(
                'Live document scanning is currently available on mobile devices. Desktop support is coming soon.',
                'लाइव दस्तावेज़ स्कैनिंग अभी फ़ोन पर उपलब्ध है। कंप्यूटर समर्थन जल्द आएगा।',
              )}
            </p>
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Smartphone size={20} />
              {s('Continue on Your Phone', 'फ़ोन पर जारी रखें')}
            </h2>
            <p className="text-sm leading-6 text-ff-muted">
              {s(
                'Open your phone camera, point it at the QR code and tap the link. Choose Start Scanning to begin.',
                'फ़ोन के कैमरे से QR कोड स्कैन करें, लिंक खोलें और स्कैन शुरू करें दबाएँ।',
              )}
            </p>
            <button
              className="ff-btn-primary"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(url);
                  update(s('Link copied', 'लिंक कॉपी हो गया'));
                } catch {
                  update(s('Copy the address under the code manually.', 'कोड के नीचे का पता कॉपी करें।'));
                }
              }}
            >
              <Copy size={16} />
              {s('Copy scanner link', 'स्कैनर लिंक कॉपी करें')}
            </button>
            <p role="status" className="text-sm">
              {message}
            </p>
          </div>
          <figure className="mx-auto min-w-0 max-w-full text-center">
            <QRCodeSVG
              value={url}
              size={224}
              marginSize={4}
              level="M"
              title={title}
              className="mx-auto h-auto max-w-full rounded-2xl border border-ff-divider bg-white"
            />
            <figcaption className="mt-4 select-all break-all text-xs text-ff-muted">{url}</figcaption>
          </figure>
        </section>
      )}
      <p className="my-6 flex items-center gap-2 text-sm text-ff-muted">
        <ShieldCheck size={18} className="shrink-0" />
        {s(
          'Private on your phone. Save your PDF before leaving this page.',
          'स्कैन फ़ोन पर रहता है। पेज छोड़ने से पहले PDF सहेजें।',
        )}
      </p>
      <div className="flex flex-wrap gap-4 text-sm font-semibold text-ff-link">
        <Link to="/articles/scan-to-pdf">{s('Scanning guide', 'स्कैन गाइड')}</Link>
        {tool.related.map((slug) => (
          <Link key={slug} to={'/' + slug}>
            {t(slug + '.0')}
          </Link>
        ))}
      </div>
    </div>
  );
}
