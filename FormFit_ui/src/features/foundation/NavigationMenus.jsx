import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { categories, groupedTools, groups, toolName, availableTools } from './catalog';
import { LanguageSelector } from './Preferences';

function NavigationDropdown({ category, mobile, open, toggle, active }) {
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
    <button className="ff-nav-link w-full justify-between whitespace-nowrap" data-trigger={!mobile || undefined}
      data-active={active} aria-expanded={open} aria-controls={id} onClick={() => toggle(category)}>
      {t(category)}<ChevronDown size={14} className={open ? 'rotate-180' : ''} />
    </button>
    <div id={id} className={mobile ? 'pl-3' : 'ff-popover ff-dropdown'} hidden={!open}>
      <NavLink className="ff-nav-link text-indigo-600 dark:text-indigo-300" to={'/' + category + '-tools'}>{t(category)} <ArrowRight size={15} /></NavLink>
      <div className={!mobile && category !== 'exam' ? 'grid grid-cols-2 gap-x-4' : ''}>
        {groupedTools(category,true).map(({ key, tools }) => <section key={key}>
          <h3 className="px-3 pb-1 pt-3 text-xs font-bold text-indigo-700 dark:text-indigo-300">{groups[key][Number(i18n.resolvedLanguage === 'hi')]}</h3>
          {tools.map(tool => <NavLink key={tool.id} className="ff-nav-link" to={tool.route}>{toolName(tool,t)}</NavLink>)}
        </section>)}
      </div>
      <NavLink className="ff-nav-link mt-2 border-t border-slate-200 dark:border-slate-700" to="/all-tools">{i18n.resolvedLanguage === 'hi' ? 'सभी टूल देखें' : 'View All Tools'} <ArrowRight size={14} /></NavLink>
    </div>
  </div>;
}

export default function NavigationMenus({ mobile = false, panel, toggle }) {
  const { t, i18n } = useTranslation('foundation');
  const { pathname } = useLocation();
  const [section, setSection] = useState('');
  const current = availableTools.find(tool => tool.route === pathname)?.category;
  const expand = key => setSection(key === section ? '' : key);
  return <nav id={mobile ? 'mobile-navigation' : 'desktop-navigation'} aria-label={t('menu')}
    className={mobile ? 'ff-popover ff-drawer lg:!hidden' : 'hidden items-center lg:flex xl:gap-2'}>
    <NavLink className="ff-nav-link" to="/">{t('home')}</NavLink>
    {categories.map(category => <NavigationDropdown key={category} category={category} mobile={mobile}
      active={current === category || pathname === '/' + category + '-tools'}
      open={(mobile ? section : panel) === category} toggle={mobile ? expand : toggle} />)}
    <NavLink className="ff-nav-link" to="/articles">{i18n.resolvedLanguage === 'hi' ? 'गाइड' : 'Guides'}</NavLink>
    {mobile && <LanguageSelector mobile />}
  </nav>;
}
