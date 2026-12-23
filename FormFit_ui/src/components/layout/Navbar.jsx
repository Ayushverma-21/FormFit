import BrandLogo from '../common/BrandLogo';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import {
  ChevronDown,
  Globe,
  Menu,
  Monitor,
  Moon,
  Search,
  Sun,
  X,
} from '../common/icons';
import { setLanguage, setTheme } from '../../store/uiSlice';
import { ALL_TOOLS, TOOL_CATEGORIES } from '../../utils/toolsCatalog';

export default function Navbar() {
  const { t, i18n } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, language } = useSelector((state) => state.ui);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navRef = useRef(null);

  const imageTools = ALL_TOOLS.filter((item) => item.category === TOOL_CATEGORIES.IMAGE).slice(0, 10);
  const pdfTools = ALL_TOOLS.filter((item) => item.category === TOOL_CATEGORIES.PDF);
  const examTools = ALL_TOOLS.filter((item) => item.category === TOOL_CATEGORIES.EXAM);

  useEffect(() => {
    setMobileOpen(false);
    setActiveDropdown(null);
    setSearchOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleLanguageChange = (lang) => {
    dispatch(setLanguage(lang));
    i18n.changeLanguage(lang);
    setActiveDropdown(null);
  };

  const handleThemeChange = (nextTheme) => {
    dispatch(setTheme(nextTheme));
    setActiveDropdown(null);
  };

  const searchResults = searchQuery.trim()
    ? ALL_TOOLS.filter(
        (tool) =>
          tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          tool.shortDesc.toLowerCase().includes(searchQuery.toLowerCase()) ||
          tool.keywords.some((kw) => kw.toLowerCase().includes(searchQuery.toLowerCase()))
      ).slice(0, 8)
    : [];

  const renderThemeIcon = () => {
    if (theme === 'dark') return <Moon className="h-4 w-4" />;
    if (theme === 'light') return <Sun className="h-4 w-4" />;
    return <Monitor className="h-4 w-4" />;
  };

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-ff-border dark:bg-ff-nav/95"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link to="/" aria-label="FormFit" className="inline-flex shrink-0 items-center rounded-lg">
          <BrandLogo />
        </Link>

        {/* Desktop Navigation */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          <Link
            to="/"
            className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-ff-heading dark:hover:bg-ff-hover"
          >
            {t('nav.home')}
          </Link>

          {/* Image Tools Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setActiveDropdown(activeDropdown === 'image' ? null : 'image')}
              className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-ff-heading dark:hover:bg-ff-hover"
              aria-expanded={activeDropdown === 'image'}
            >
              <span>{t('nav.imageTools')}</span>
              <ChevronDown className="h-4 w-4" />
            </button>
            {activeDropdown === 'image' && (
              <div className="absolute left-0 top-full mt-2 w-72 rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-ff-border dark:bg-ff-card">
                <div className="grid gap-0.5">
                  {imageTools.map((tool) => (
                    <Link
                      key={tool.slug}
                      to={tool.path}
                      className="rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-blue-50 hover:text-[#2563EB] dark:hover:text-ff-link dark:text-ff-heading dark:hover:bg-ff-hover"
                    >
                      {tool.name}
                    </Link>
                  ))}
                  <Link
                    to="/all-tools?category=image"
                    className="mt-1 border-t border-slate-100 px-3 py-2 text-xs font-semibold text-[#2563EB] dark:text-ff-link dark:border-ff-border"
                  >
                    {t('home.viewAll')} {t('nav.imageTools')} →
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* PDF Tools Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setActiveDropdown(activeDropdown === 'pdf' ? null : 'pdf')}
              className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-ff-heading dark:hover:bg-ff-hover"
              aria-expanded={activeDropdown === 'pdf'}
            >
              <span>{t('nav.pdfTools')}</span>
              <ChevronDown className="h-4 w-4" />
            </button>
            {activeDropdown === 'pdf' && (
              <div className="absolute left-0 top-full mt-2 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-ff-border dark:bg-ff-card">
                <div className="grid gap-0.5">
                  {pdfTools.map((tool) => (
                    <Link
                      key={tool.slug}
                      to={tool.path}
                      className="rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-blue-50 hover:text-[#2563EB] dark:hover:text-ff-link dark:text-ff-heading dark:hover:bg-ff-hover"
                    >
                      {tool.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Exam Tools Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setActiveDropdown(activeDropdown === 'exam' ? null : 'exam')}
              className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-ff-heading dark:hover:bg-ff-hover"
              aria-expanded={activeDropdown === 'exam'}
            >
              <span>{t('nav.examTools')}</span>
              <ChevronDown className="h-4 w-4" />
            </button>
            {activeDropdown === 'exam' && (
              <div className="absolute left-0 top-full mt-2 w-72 rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-ff-border dark:bg-ff-card">
                <div className="grid gap-0.5">
                  {examTools.map((tool) => (
                    <Link
                      key={tool.slug}
                      to={tool.path}
                      className="rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-blue-50 hover:text-[#2563EB] dark:hover:text-ff-link dark:text-ff-heading dark:hover:bg-ff-hover"
                    >
                      {tool.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link
            to="/all-tools"
            className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-ff-heading dark:hover:bg-ff-hover"
          >
            {t('nav.allTools')}
          </Link>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5">
          {/* Search Trigger */}
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-ff-heading dark:hover:bg-ff-hover"
            aria-label="Search tools"
          >
            <Search className="h-4 w-4" />
          </button>

          {/* Language Switcher */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setActiveDropdown(activeDropdown === 'lang' ? null : 'lang')}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-semibold uppercase text-slate-700 hover:bg-slate-100 dark:text-ff-heading dark:hover:bg-ff-hover"
              aria-label={t('nav.language')}
            >
              <Globe className="h-4 w-4" />
              <span>{language}</span>
            </button>
            {activeDropdown === 'lang' && (
              <div className="absolute right-0 top-full mt-2 w-36 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-ff-border dark:bg-ff-card">
                <button
                  type="button"
                  onClick={() => handleLanguageChange('en')}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm ${
                    language === 'en'
                      ? 'bg-blue-50 font-semibold text-[#2563EB] dark:text-ff-link dark:bg-ff-info-bg'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-ff-heading dark:hover:bg-ff-hover'
                  }`}
                >
                  <span>English</span>
                  <span>EN</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleLanguageChange('hi')}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm ${
                    language === 'hi'
                      ? 'bg-blue-50 font-semibold text-[#2563EB] dark:text-ff-link dark:bg-ff-info-bg'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-ff-heading dark:hover:bg-ff-hover'
                  }`}
                >
                  <span>हिन्दी</span>
                  <span>HI</span>
                </button>
              </div>
            )}
          </div>

          {/* Theme Switcher */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setActiveDropdown(activeDropdown === 'theme' ? null : 'theme')}
              className="inline-flex items-center gap-1 rounded-lg p-2 text-slate-700 hover:bg-slate-100 dark:text-ff-heading dark:hover:bg-ff-hover"
              aria-label={t('nav.theme')}
            >
              {renderThemeIcon()}
            </button>
            {activeDropdown === 'theme' && (
              <div className="absolute right-0 top-full mt-2 w-36 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-ff-border dark:bg-ff-card">
                {[
                  { value: 'light', label: t('nav.themeLight'), Icon: Sun },
                  { value: 'dark', label: t('nav.themeDark'), Icon: Moon },
                  { value: 'system', label: t('nav.themeSystem'), Icon: Monitor },
                ].map(({ value, label, Icon }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => handleThemeChange(value)}
                    className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm ${
                      theme === value
                        ? 'bg-blue-50 font-semibold text-[#2563EB] dark:text-ff-link dark:bg-ff-info-bg'
                        : 'text-slate-700 hover:bg-slate-100 dark:text-ff-heading dark:hover:bg-ff-hover'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 dark:text-ff-heading dark:hover:bg-ff-hover lg:hidden"
            aria-label="Toggle mobile menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 dark:border-ff-border dark:bg-ff-card">
          <div className="mx-auto max-w-3xl">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400 dark:text-ff-muted" />
              <input
                type="search"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && searchResults.length > 0) {
                    navigate(searchResults[0].path);
                    setSearchOpen(false);
                    setSearchQuery('');
                  }
                }}
                placeholder={t('nav.searchPlaceholder')}
                className="ff-input pl-9"
              />
            </div>
            {searchQuery.trim() && (
              <div className="mt-2 max-h-64 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm dark:border-ff-border dark:bg-ff-card">
                {searchResults.length ? (
                  searchResults.map((tool) => (
                    <Link
                      key={tool.slug}
                      to={tool.path}
                      onClick={() => {
                        setSearchOpen(false);
                        setSearchQuery('');
                      }}
                      className="flex items-center justify-between rounded-lg px-3 py-2 text-sm hover:bg-blue-50 dark:hover:bg-ff-hover"
                    >
                      <span className="font-medium text-slate-900 dark:text-ff-heading">{tool.name}</span>
                      <span className="text-xs uppercase text-slate-400 dark:text-ff-muted">{tool.category}</span>
                    </Link>
                  ))
                ) : (
                  <p className="px-3 py-2 text-sm text-slate-500 dark:text-ff-muted">{t('common.noToolsFound')}</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-slate-200 bg-white px-4 py-4 dark:border-ff-border dark:bg-ff-card lg:hidden"
        >
          <div className="flex flex-col gap-1">
            <Link to="/" className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-100 dark:hover:bg-ff-hover">
              {t('nav.home')}
            </Link>
            <Link to="/photo-resizer" className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-100 dark:hover:bg-ff-hover">
              Photo Resizer
            </Link>
            <Link to="/signature-resizer" className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-100 dark:hover:bg-ff-hover">
              Signature Resizer
            </Link>
            <Link to="/all-tools?category=image" className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-100 dark:hover:bg-ff-hover">
              {t('nav.imageTools')}
            </Link>
            <Link to="/all-tools?category=pdf" className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-100 dark:hover:bg-ff-hover">
              {t('nav.pdfTools')}
            </Link>
            <Link to="/exam-tools" className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-100 dark:hover:bg-ff-hover">
              {t('nav.examTools')}
            </Link>
            <Link to="/all-tools" className="rounded-lg px-3 py-2 text-sm font-semibold text-[#2563EB] dark:text-ff-link hover:bg-blue-50 dark:hover:bg-ff-hover">
              {t('nav.allTools')}
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
