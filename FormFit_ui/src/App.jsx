import { CookieConsentProvider } from './privacy/CookieConsentContext';
import ToastContainer from './components/common/ToastContainer';
import CookieConsentBanner from './components/common/CookieConsentBanner';
import { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { useSelector } from 'react-redux';
import AppRoutes from './routes/FoundationRoutes';
import { useTranslation } from 'react-i18next';

export default function App() {
  const theme = useSelector((state) => state.ui.theme);
  const { i18n } = useTranslation();
  useEffect(() => { document.documentElement.lang = i18n.resolvedLanguage || 'en'; }, [i18n.resolvedLanguage]);

  useEffect(() => {
    const applyTheme = () => {
      const prefersDark =
        window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      const shouldDark = theme === 'dark' || (theme === 'system' && prefersDark);
      document.documentElement.classList.toggle('dark', shouldDark);
      document.documentElement.style.colorScheme = shouldDark ? 'dark' : 'light';
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', shouldDark ? '#010409' : '#F8F9FF');
    };
    applyTheme();

    if (theme === 'system' && window.matchMedia) {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      mq.addEventListener('change', applyTheme);
      return () => mq.removeEventListener('change', applyTheme);
    }
    return undefined;
  }, [theme]);

  return (
    <BrowserRouter>
      <CookieConsentProvider>
        <AppRoutes />
        <ToastContainer />
        <CookieConsentBanner />
      </CookieConsentProvider>
    </BrowserRouter>
  );
}
