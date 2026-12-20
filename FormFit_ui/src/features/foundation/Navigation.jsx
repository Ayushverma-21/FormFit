import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Search, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import BrandLogo from '../../components/common/BrandLogo';
import NavigationMenus from './NavigationMenus';
import ToolSearch from './ToolSearch';
import { LanguageSelector, ThemeSelector } from './Preferences';

export default function Navigation() {
  const { t } = useTranslation('foundation');
  const location = useLocation();
  const [panel, setPanel] = useState('');
  const root = useRef(null);
  const toggle = key => setPanel(current => current === key ? '' : key);
  useEffect(() => setPanel(''), [location]);
  useEffect(() => {
    const desktop = window.matchMedia?.('(min-width: 1024px)');
    const close = () => setPanel('');
    const outside = event => {
      const holder = root.current;
      const open = holder.querySelector('[aria-expanded=true][data-trigger]');
      if (open && !open.contains(event.target) && !document.getElementById(open.getAttribute('aria-controls'))?.contains(event.target)) close();
    };
    const key = event => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !document.querySelector('[aria-modal=true]')) {
        event.preventDefault();
        setPanel('search');
        root.current.querySelector('#navigation-search')?.focus();
      }
      if (event.key === 'Escape' && panel) {
        close();
        root.current.querySelector('[aria-expanded=true][data-trigger]')?.focus();
      }
    };
    desktop?.addEventListener?.('change', close);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', key);
    return () => {
      desktop?.removeEventListener?.('change', close);
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('keydown', key);
    };
  }, [panel]);
  return <header ref={root} className="sticky top-0 z-40 border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
    onClick={e => { if (e.target.closest('a')) setPanel(''); }}>
    <a href="#main" className="sr-only focus:not-sr-only">{t('skip')}</a>
    <div className="relative mx-auto flex h-16 max-w-7xl items-center gap-1 px-3 sm:px-6 lg:gap-3">
      <Link to="/" aria-label="FormFit" className="mr-auto w-[120px] shrink-0 sm:w-36"><BrandLogo /></Link>
      <NavigationMenus panel={panel} toggle={toggle} />
      <div className="flex items-center lg:ml-auto">
        <button className="ff-nav-icon" data-trigger aria-label={t('navSearch')} aria-keyshortcuts="Control+k Meta+k"
          aria-expanded={panel === 'search'} aria-controls="tool-finder" onClick={() => toggle('search')}><Search size={19} /></button>
        {panel === 'search' && <ToolSearch close={() => setPanel('')} />}
        <div className="hidden lg:block"><LanguageSelector /></div>
        <ThemeSelector />
        <button className="ff-nav-icon inline-flex lg:!hidden" data-trigger aria-label={t('menu')} aria-controls="mobile-navigation"
          aria-expanded={panel === 'mobile'} onClick={() => toggle('mobile')}>
          {panel === 'mobile' ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      {panel === 'mobile' && <NavigationMenus mobile />}
    </div>
  </header>;
}
