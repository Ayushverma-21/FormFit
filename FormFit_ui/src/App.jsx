import { CookieConsentProvider } from './privacy/CookieConsentContext';
import Update from './Install';
import ToastContainer from './components/common/ToastContainer';
import CookieConsentBanner from './components/common/CookieConsentBanner';
import ChatbotWidget from './components/chatbot/ChatbotWidget';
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
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.style.colorScheme = theme;
    document.querySelector('link[rel="icon"]')?.setAttribute('href', theme === 'dark' ? '/favicon-dark.svg' : '/favicon.svg');
    const background = getComputedStyle(root).getPropertyValue('--ff-bg').trim();
    root.style.backgroundColor = background;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', background);
  }, [theme]);

  return (
    <BrowserRouter>
      <CookieConsentProvider>
        <AppRoutes />
        <ToastContainer />
        <CookieConsentBanner />
        <Update />
        <ChatbotWidget />
      </CookieConsentProvider>
    </BrowserRouter>
  );
}
