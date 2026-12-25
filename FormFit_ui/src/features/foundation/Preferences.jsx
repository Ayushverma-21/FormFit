import { Moon, Sun } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { setTheme } from '../../store/uiSlice';

export function ThemeToggle({ footer = false, onToggle }) {
  const { t } = useTranslation('foundation');
  const dark = useSelector(state => state.ui.theme === 'dark');
  const dispatch = useDispatch();
  const label = t(dark ? 'switchToLight' : 'switchToDark');
  const Icon = dark ? Sun : Moon;

  return (
    <button
      type="button"
      id={footer ? 'footer-theme' : 'theme'}
      className={`border border-ff-outline-border hover:border-ff-border-hover ${footer ? 'inline-flex h-10 w-10 items-center justify-center justify-self-end' : 'ff-nav-icon'}`}
      aria-label={label}
      title={label}
      onClick={() => {
        dispatch(setTheme(dark ? 'light' : 'dark'));
        onToggle?.();
      }}
    >
      <Icon size={footer ? 17 : 19} aria-hidden="true" />
    </button>
  );
}
