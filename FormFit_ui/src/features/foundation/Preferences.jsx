import { Moon, Sun, Monitor } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { setTheme } from '../../store/uiSlice';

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
