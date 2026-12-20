import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { setTheme, setLanguage } from '../store/uiSlice';
import { apiRoot, choices, consentKey, fallback, makeConsent, persistConsent, readConsent } from './consent';
import { applyConsent } from './integrations';

const denied = choices(false);
export const CookieConsentContext = createContext({ config: fallback, categories: denied, openSettings: () => {} });
export const useCookieConsent = () => useContext(CookieConsentContext);

export function CookieConsentProvider({ children }) {
  const [config, setConfig] = useState(null);
  const [record, setRecord] = useState(null);
  const [editing, setEditing] = useState(false);
  const [volatile, setVolatile] = useState(false);
  const { i18n } = useTranslation();
  const dispatch = useDispatch();
  const theme = useSelector(state => state.ui.theme);
  const language = i18n.resolvedLanguage;
  const [loaded, setLoaded] = useState(false);
  const requestId = useRef(0);
  const categories = record?.categories || denied;

  const refresh = useCallback(async signal => {
    const id = ++requestId.current;
    let next;
    try {
      const { data } = await axios.get(apiRoot, { signal, timeout: 4000, withCredentials: false });
      if (Number.isInteger(data?.days) && data.days >= 1 && data.days <= 365 && typeof data.version === 'string'
          && data.policies && Array.isArray(data.registry)) next = data;
    } catch { /* Use bundled policies if the API is unavailable. */ }
    if (signal?.aborted || requestId.current !== id) return;
    setConfig(old => next || old || fallback);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const check = () => refresh(controller.signal);
    check();
    const timer = setInterval(check, 300000);
    window.addEventListener('focus', check);
    return () => {
      controller.abort();
      clearInterval(timer);
      window.removeEventListener('focus', check);
    };
  }, [refresh]);

  useEffect(() => {
    if (!config) return;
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
    config: config || fallback, categories, editing, volatile, refresh,
    ready: loaded, decided: !!record,
    openSettings: () => setEditing(true),
    closeSettings: () => setEditing(false),
    save(selected) {
      const next = makeConsent(selected, config || fallback);
      setVolatile(!persistConsent(next));
      setRecord(next);
      setEditing(false);
    },
  }), [config, record, categories, editing, volatile, refresh, loaded]);
  return <CookieConsentContext.Provider value={value}>{children}</CookieConsentContext.Provider>;
}
