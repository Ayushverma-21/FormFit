import {availability} from '../../studio/scanner/device'
import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { categories, groupedTools, groups, toolName, registry } from './catalog';
import { canonicalPath } from './toolRoutes';
import LanguageSelector from './LanguageSelector';

function NavigationDropdown({ category, mobile, open, toggle, active, currentPath }) {
  const { t, i18n } = useTranslation('foundation');
  const id = (mobile ? 'drawer-' : 'nav-') + category;
  function move(e) {
    if (!['ArrowDown','ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    const links = [...e.currentTarget.querySelectorAll('a')];
    if (!open) toggle(category);
    const index = links.indexOf(e.target);
    const next = e.key === 'ArrowDown' ? index + 1 : index <= 0 ? links.length - 1 : index - 1;
    requestAnimationFrame(() => links[next % links.length]?.focus());
  }
  return <div onKeyDown={move}>
    <button type="button" className="ff-nav-link ff-nav-primary w-full justify-between whitespace-nowrap" data-trigger={!mobile || undefined}
      data-active={active} aria-current={active ? 'location' : undefined} aria-expanded={open} aria-controls={id} onClick={() => toggle(category)}>
      {t(category)}<ChevronDown size={14} className={open ? 'rotate-180' : ''} />
    </button>
    <div id={id} className={mobile ? 'pl-3' : 'ff-popover ff-dropdown'} hidden={!open}>
      <Link className="ff-nav-link text-ff-link" to={'/' + category + '-tools'}>{t(category)} <ArrowRight size={15} /></Link>
      <div className={!mobile && category !== 'exam' ? 'grid grid-cols-2 gap-x-4' : ''}>
        {groupedTools(category,true).map(({ key, tools }) => <section key={key}>
          <h3 className="px-3 pb-1 pt-3 text-xs font-bold text-ff-link">{groups[key][Number(i18n.resolvedLanguage === 'hi')]}</h3>
          {tools.map(tool => <Link key={tool.id} className="ff-nav-link" to={tool.route}
            aria-current={currentPath === tool.route ? 'page' : undefined}>{toolName(tool,t)}{tool.mobileOnly&&<small className="ml-auto text-ff-muted">{availability(tool,t)}</small>}</Link>)}
        </section>)}
      </div>
      <NavLink className="ff-nav-link mt-2 border-t border-ff-divider" to="/all-tools">{i18n.resolvedLanguage === 'hi' ? 'सभी टूल देखें' : 'View All Tools'} <ArrowRight size={14} /></NavLink>
    </div>
  </div>;
}

export default function NavigationMenus({ mobile = false, panel, toggle }) {
  const { t, i18n } = useTranslation('foundation');
  const { pathname } = useLocation();
  const [section, setSection] = useState('');
  const path = canonicalPath(pathname);
  const current = registry.find(tool => tool.route === path)?.category
    ?? categories.find(category => path === '/' + category + '-tools')
    ?? (path === '/exam-photo-resizer' || path.startsWith('/exam-tools/') ? 'exam' : undefined);
  const expand = key => setSection(previous => key === previous ? '' : key);
  return <nav id={mobile ? 'mobile-navigation' : 'desktop-navigation'} aria-label={t('menu')}
    data-section-open={mobile && section ? 'true' : undefined}
    className={mobile ? 'ff-popover ff-drawer xl:!hidden' : 'hidden items-center gap-2 xl:flex'}>
    <NavLink className="ff-nav-link ff-nav-primary" to="/" end>{t('home')}</NavLink>
    {categories.map(category => <NavigationDropdown key={category} category={category} mobile={mobile}
      active={current === category} currentPath={path}
      open={(mobile ? section : panel) === category} toggle={mobile ? expand : toggle} />)}
    <NavLink className="ff-nav-link ff-nav-primary" to="/articles">{i18n.resolvedLanguage === 'hi' ? 'गाइड' : 'Guides'}</NavLink>
    <NavLink className="ff-nav-link ff-nav-primary whitespace-nowrap" to="/download">{t('getApp')}</NavLink>
    {mobile && <LanguageSelector mobile />}
  </nav>;
}
