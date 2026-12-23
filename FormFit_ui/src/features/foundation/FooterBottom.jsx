import { ArrowUp, Moon, Sun } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { setTheme } from '../../store/uiSlice';
import LanguageSelector from './LanguageSelector';

function BackToTop() {
  const { t } = useTranslation('foundation');
  function goUp() {
    document.querySelector('header a[href="/"]')?.focus({ preventScroll: true });
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    window.scrollTo({ top: 0, left: 0, behavior: reduced ? 'instant' : 'smooth' });
  }
  return <button type="button" className="ff-footer-top justify-self-end" onClick={goUp}>
    {t('footerTop')} <ArrowUp size={15} aria-hidden="true" />
  </button>;
}

export default function FooterBottom() {
  const { t } = useTranslation('foundation');
  const dispatch = useDispatch();
  function toggleTheme() {
    // App applies the effective theme, including the system preference.
    dispatch(setTheme(document.documentElement.classList.contains('dark') ? 'light' : 'dark'));
  }
  return (
    <div className="ff-footer-bottom">
      <p className="text-xs leading-5">{t('footerIndependence')}</p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-5 gap-y-1">
        <small className="text-xs leading-5">© {new Date().getFullYear()} FormFit. {t('footerCopyright')}</small>
        <div className="grid w-full grid-cols-2 items-center gap-x-3 text-sm sm:flex sm:w-auto sm:flex-wrap sm:gap-x-4">
          <LanguageSelector footer />
          <button type="button" className="inline-flex h-10 w-10 items-center justify-center justify-self-end"
            onClick={toggleTheme} aria-label={t('footerTheme')} title={t('footerTheme')}>
            <Moon aria-hidden="true" size={17} className="dark:hidden" />
            <Sun aria-hidden="true" size={17} className="hidden dark:block" />
          </button>
          <a className="inline-flex min-h-10 items-center" href="/sitemap.xml">{t('footerSitemap')}</a>
          <BackToTop />
        </div>
      </div>
    </div>
  );
}
