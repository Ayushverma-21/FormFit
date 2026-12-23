import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const control = 'inline-flex h-10 w-10 items-center justify-center rounded-lg text-sm font-semibold';
const link = control + ' border border-slate-200 bg-white text-slate-700 hover:border-indigo-400 hover:text-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-ff-border dark:bg-ff-card dark:text-ff-heading dark:hover:border-ff-accent dark:hover:text-ff-link dark:focus-visible:ring-ff-focus';

export default function ToolPagination({ page, pages }) {
  const { t } = useTranslation('foundation');
  const [params] = useSearchParams();
  function destination(number) {
    const next = new URLSearchParams(params);
    if (number === 1) next.delete('page');
    else next.set('page', String(number));
    return { search: next.toString(), hash: '#tools' };
  }

  return (
    <nav aria-label={t('toolPages')} className="mt-8 flex items-center justify-center gap-1.5">
      {page > 1 && (
        <Link to={destination(page - 1)} rel="prev" className={link} aria-label={t('previousTools')}>
          <ChevronLeft size={18} aria-hidden="true" />
        </Link>
      )}
      <span role="status" className="px-3 text-sm font-medium min-[420px]:sr-only">
        {t('toolPageStatus', { page, pages })}
      </span>
      <div className="hidden items-center gap-1.5 min-[420px]:flex">
        {Array.from({ length: pages }, (_, index) => index + 1).map(number =>
          number === page ? (
            <span key={number} aria-current="page" className={control + ' bg-indigo-600 text-white dark:bg-ff-button'}>{number}</span>
          ) : (
            <Link key={number} to={destination(number)} className={link} aria-label={t('toolPage', { number })}>{number}</Link>
          )
        )}
      </div>
      {page < pages && (
        <Link to={destination(page + 1)} rel="next" className={link} aria-label={t('nextTools')}>
          <ChevronRight size={18} aria-hidden="true" />
        </Link>
      )}
    </nav>
  );
}
