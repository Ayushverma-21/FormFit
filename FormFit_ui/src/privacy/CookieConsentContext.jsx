import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { setTheme, setLanguage } from '../store/uiSlice';
import { choices, consentKey, fallback, makeConsent, persistConsent, readConsent } from './consent';
import { applyConsent } from './integrations';

const denied = choices(false);
export const CookieConsentContext = createContext({ config: fallback, categories: denied, openSettings: () => {} });
export const useCookieConsent = () => useContext(CookieConsentContext);

export function CookieConsentProvider({ children }) {
  const config = fallback;
  const [record, setRecord] = useState(null);
  const [editing, setEditing] = useState(false);
  const [volatile, setVolatile] = useState(false);
  const { i18n } = useTranslation();
  const dispatch = useDispatch();
  const theme = useSelector(state => state.ui.theme);
  const language = i18n.resolvedLanguage;
  const [loaded, setLoaded] = useState(false);
  const categories = record?.categories || denied;

  useEffect(() => {
    function sync(event) {
      if (event && event.key !== null && event.key !== consentKey) return;
      const saved = readConsent(config);
      if (!saved && !event) persistConsent(null);
      if (saved?.categories.preferences) {
        try {
          const lang = localStorage.getItem('formfit_lang');
          const mode = localStorage.getItem('formfit_theme');
          if (mode) dispatch(setTheme(mode));
          if (['en','hi'].includes(lang)) {
            dispatch(setLanguage(lang));
            i18n.changeLanguage(lang);
          }
        } catch { /* Use current tab settings. */ }
      }
      setRecord(saved);
      if (loaded || event) setEditing(false);
      setLoaded(true);
    }
    sync();
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [config?.version, config?.days, dispatch, i18n]);

  useEffect(() => {
    if (!record) return;
    let timer;
    function expire() {
      const remaining = record.expiresAt - Date.now();
      if (remaining > 0) timer = setTimeout(expire, Math.min(remaining, 2147483647));
      else {
        setRecord(null);
        setEditing(false);
        persistConsent(null);
      }
    }
    expire();
    return () => clearTimeout(timer);
  }, [record]);

  useEffect(() => {
    if (!loaded) return;
    applyConsent(categories);
  }, [categories, loaded]);

  useEffect(() => {
    if (!loaded) return;
    try {
      if (categories.preferences) {
        localStorage.setItem('formfit_lang', language);
        localStorage.setItem('formfit_theme', theme);
      } else {
        localStorage.removeItem('formfit_lang');
        localStorage.removeItem('formfit_theme');
      }
    } catch { /* Preferences remain usable without storage. */ }
  }, [language, theme, categories, loaded]);

  const value = useMemo(() => ({
    config, categories, editing, volatile,
    ready: loaded, decided: !!record,
    openSettings(event) {
      // WebKit does not always focus a clicked button. Remember the opener for Escape.
      event?.currentTarget?.focus?.({ preventScroll: true });
      setEditing(true);
    },
    closeSettings: () => setEditing(false),
    save(selected) {
      const next = makeConsent(selected, config);
      setVolatile(!persistConsent(next));
      setRecord(next);
      setEditing(false);
    },
  }), [config, record, categories, editing, volatile, loaded]);
  return <CookieConsentContext.Provider value={value}>{children}</CookieConsentContext.Provider>;
}
