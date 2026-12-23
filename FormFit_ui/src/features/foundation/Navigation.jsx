import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Search, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import BrandLogo from '../../components/common/BrandLogo';
import { canonicalPath } from './toolRoutes';
import NavigationMenus from './NavigationMenus';
import ToolSearch from './ToolSearch';
import LanguageSelector from './LanguageSelector';
import { ThemeSelector } from './Preferences';

export default function Navigation() {
  const { t } = useTranslation('foundation');
  const location = useLocation();
  const [panel, setPanel] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const root = useRef(null);
  const close = useCallback(() => {
    setPanel('');
    setMobileOpen(false);
  }, []);
  const toggle = key => {
    setMobileOpen(false);
    setPanel(current => current === key ? '' : key);
  };
  useEffect(close, [close, location]);
  useEffect(() => {
    const desktop = window.matchMedia?.('(min-width: 1024px)');
    const openTrigger = () => root.current?.querySelector('[aria-expanded=true][data-trigger]');
    const outside = event => {
      // The drawer's language list is portalled outside its scroll container.
      if (event.target.closest?.('#mobile-language-list')) return;
      const open = openTrigger();
      if (open && !open.contains(event.target) && !document.getElementById(open.getAttribute('aria-controls'))?.contains(event.target)) close();
    };
    const key = event => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !document.querySelector('[aria-modal=true]')) {
        event.preventDefault();
        setMobileOpen(false);
        setPanel('search');
        root.current.querySelector('#navigation-search')?.focus();
      }
      if (event.key === 'Escape') {
        const trigger = openTrigger();
        close();
        trigger?.focus({ preventScroll: true });
      }
    };
    const markKeyboard = event => {
      if (!['Shift', 'Control', 'Alt', 'Meta'].includes(event.key)) root.current?.setAttribute('data-keyboard', '');
    };
    const markPointer = () => root.current?.removeAttribute('data-keyboard');
    desktop?.addEventListener?.('change', close);
    document.addEventListener('keydown', markKeyboard, true);
    document.addEventListener('pointerdown', markPointer, true);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', key);
    return () => {
      desktop?.removeEventListener?.('change', close);
      document.removeEventListener('keydown', markKeyboard, true);
      document.removeEventListener('pointerdown', markPointer, true);
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('keydown', key);
    };
  }, [close]);
  // Intercept before React Router replaces the current history entry.
  function selectLink(event) {
    const link = event.target.closest('a[href^="/"]');
    if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    // BrowserRouter writes history before React commits a pending transition.
    // A second click can still see the previous useLocation() value.
    if (canonicalPath(link.pathname) === canonicalPath(window.location.pathname)) event.preventDefault();
    close();
  }

  return <header ref={root} data-panel-open={panel || mobileOpen ? 'true' : undefined} className="sticky top-0 z-40 border-b border-slate-200 bg-white dark:border-ff-border dark:bg-ff-nav"
    onClickCapture={selectLink}>
    <a href="#main" className="sr-only focus:not-sr-only">{t('skip')}</a>
    <div className="relative mx-auto flex h-16 max-w-7xl items-center gap-1 px-3 sm:px-6 lg:gap-3">
      <Link to="/" aria-label="FormFit" className="mr-auto w-[120px] shrink-0 sm:w-36"><BrandLogo /></Link>
      <NavigationMenus panel={panel} toggle={toggle} />
      <div className="flex items-center lg:ml-auto">
        <button className="ff-nav-icon" data-trigger aria-label={t('navSearch')} aria-keyshortcuts="Control+k Meta+k"
          aria-expanded={panel === 'search'} aria-controls="tool-finder" onClick={() => toggle('search')}><Search size={19} /></button>
        {panel === 'search' && <ToolSearch />}
        <div className="hidden lg:block"><LanguageSelector /></div>
        <ThemeSelector />
        <button className="ff-nav-icon inline-flex lg:!hidden" data-trigger aria-label={t('menu')} aria-controls="mobile-navigation"
          aria-expanded={mobileOpen} onClick={() => { setPanel(''); setMobileOpen(open => !open); }}>
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      {mobileOpen && <NavigationMenus mobile />}
    </div>
  </header>;
}
