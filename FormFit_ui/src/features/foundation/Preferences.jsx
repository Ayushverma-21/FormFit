import { Globe, Moon, Sun, Monitor } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { setLanguage, setTheme } from '../../store/uiSlice';

export function LanguageSelector({ mobile = false, footer = false }) {
  const dispatch = useDispatch();
  const { t, i18n } = useTranslation('foundation');
  const changeLanguage = event => {
    const language = event.target.value;
    dispatch(setLanguage(language));
    i18n.changeLanguage(language);
  };
  const options = <><option value="en">English</option><option value="hi">हिन्दी</option></>;
  if (footer) return <label className="ff-footer-language">
    <Globe size={16} aria-hidden="true" />
    <select aria-label={t('footerLanguage')} value={i18n.resolvedLanguage || 'en'} onChange={changeLanguage}
      className="min-h-10 cursor-pointer bg-transparent text-sm">
      {options}
    </select>
  </label>;
  return <label className={mobile ? 'flex items-center justify-between gap-2 px-3 py-2' : 'ff-nav-icon'}>
    {mobile ? t('language') : <Globe size={18} />}
    <select id={mobile ? 'mobile-language' : 'language'} aria-label={t('language')}
      className={mobile ? 'rounded-lg bg-transparent p-2' : 'absolute inset-0 w-full cursor-pointer opacity-0'}
      value={i18n.resolvedLanguage || 'en'} onChange={changeLanguage}>
      {options}
    </select>
  </label>;
}

export function ThemeSelector() {
  const { t } = useTranslation('foundation');
  const theme = useSelector(state => state.ui.theme);
  const dispatch = useDispatch();
  const Icon = theme === 'light' ? Sun : theme === 'dark' ? Moon : Monitor;
  return <label className="ff-nav-icon"><Icon size={19} />
    <select id="theme" aria-label={t('theme')} value={theme} onChange={e => dispatch(setTheme(e.target.value))}
      className="absolute inset-0 w-full cursor-pointer opacity-0">
      {['light','dark','system'].map(value => <option key={value} value={value}>{t(value)}</option>)}
    </select>
  </label>;
}
