import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ChevronRight, Home } from './icons';

export default function Breadcrumbs({ items = [] }) {
  const { t } = useTranslation('foundation');
  const origin = (import.meta.env.VITE_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
  const schema = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [{ label: t('home'), to: '/' }, ...items].map(({label,to},i) => ({
      '@type': 'ListItem', position: i + 1, name: label, item: to ? origin + to : undefined,
    })),
  };
  return (
    <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-ff-muted">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replaceAll('<', '\\u003c') }} />
      <Link
        to="/"
        className="inline-flex items-center gap-1 text-ff-link hover:underline"
      >
        <Home className="h-3.5 w-3.5" />
        <span>{t('home')}</span>
      </Link>
      {items.map((item, idx) => (
        <span key={item.label} className="inline-flex min-w-0 items-center gap-1.5">
          <ChevronRight className="h-3.5 w-3.5 text-ff-muted" />
          {item.to && idx < items.length - 1 ? (
            <Link to={item.to} className="hover:text-ff-link hover:underline">
              {item.label}
            </Link>
          ) : (
            <span className="font-medium text-ff-heading">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
