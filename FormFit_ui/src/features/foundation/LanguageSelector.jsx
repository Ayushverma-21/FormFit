import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { setLanguage } from '../../store/uiSlice';
import './languageSelector.css';

const languages = [
  { code: 'en', name: 'English' },
  { code: 'hi', name: 'हिन्दी' },
];

function LanguageList({ id, label, trigger, selected, active, choose, close }) {
  const list = useRef(null);
  useLayoutEffect(() => {
    const button = trigger.current;
    const popup = list.current;
    const viewport = window.visualViewport;
    function position() {
      const rect = button.getBoundingClientRect();
      const left = viewport?.offsetLeft ?? 0;
      const top = viewport?.offsetTop ?? 0;
      const right = left + (viewport?.width ?? document.documentElement.clientWidth);
      const bottom = top + (viewport?.height ?? window.innerHeight);
      if (rect.height && (rect.bottom <= top || rect.top >= bottom)) return close();
      const gap = 6;
      const edge = 8;
      const above = rect.top - top - gap - edge;
      const below = bottom - rect.bottom - gap - edge;
      const up = below < popup.scrollHeight + 2 && above > below;
      popup.dataset.side = up ? 'top' : 'bottom';
      popup.style.maxWidth = Math.max(0, right - left - 2 * edge) + 'px';
      popup.style.maxHeight = Math.max(0, up ? above : below) + 'px';
      popup.style.left = Math.max(left + edge, Math.min(rect.left, right - edge - popup.offsetWidth)) + 'px';
      popup.style.top = (up ? rect.top - gap - popup.offsetHeight : rect.bottom + gap) + 'px';
    }
    function outside(event) {
      if (!button.contains(event.target) && !popup.contains(event.target)) close();
    }
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => {
      if (button.getClientRects().length) position();
      else close();
    });
    observer?.observe(button);
    position();
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
    viewport?.addEventListener('resize', position);
    viewport?.addEventListener('scroll', position);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position, true);
      viewport?.removeEventListener('resize', position);
      viewport?.removeEventListener('scroll', position);
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, [trigger, close]);

  useLayoutEffect(() => {
    const option = list.current.querySelector('[data-active=true]');
    option?.scrollIntoView?.({ block: 'nearest' });
  }, [active]);

  return createPortal(
    <ul id={id} ref={list} className="ff-language-list" role="listbox" aria-label={label}
      onMouseDown={event => event.preventDefault()}>
      {languages.map(({ code, name }) => (
        <li key={code} id={id + '-' + code} lang={code} role="option" aria-selected={code === selected}
          data-active={active === code} onClick={() => choose(code)}>
          {name}
          {selected === code && <Check size={16} aria-hidden="true" />}
        </li>
      ))}
    </ul>, document.body
  );
}

export default function LanguageSelector({ mobile = false, footer = false }) {
  const { t, i18n } = useTranslation('foundation');
  const dispatch = useDispatch();
  const trigger = useRef(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(null);
  const close = useCallback(() => setOpen(false), []);
  const id = footer ? 'footer-language' : mobile ? 'mobile-language' : 'language';
  const listId = id + '-list';
  const label = t(footer ? 'footerLanguage' : 'language');
  const current = languages.find(item => item.code === i18n.resolvedLanguage) || languages[0];
  const compact = !footer && !mobile;

  function choose(code) {
    setOpen(false);
    trigger.current.focus({ preventScroll: true });
    if (code !== current.code) {
      dispatch(setLanguage(code));
      i18n.changeLanguage(code);
    }
  }

  function onKeyDown(event) {
    const { key } = event;
    if (key === 'Tab') return setOpen(false);
    if (key === 'Escape' && open) {
      event.stopPropagation();
      event.preventDefault();
      setOpen(false);
      return;
    }
    if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      if (open) choose(active || current.code);
      else { setActive(current.code); setOpen(true); }
      return;
    }
    if (!['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(key)) return;
    event.preventDefault();
    const index = languages.findIndex(item => item.code === (open && active ? active : current.code));
    const next = key === 'Home' ? 0 : key === 'End' ? languages.length - 1
      : (index + (key === 'ArrowDown' ? 1 : -1) + languages.length) % languages.length;
    setActive(languages[next].code);
    setOpen(true);
  }

  const control = <>
    <button id={id} type="button" ref={trigger} role="combobox" aria-label={label}
      aria-expanded={open} aria-controls={open ? listId : undefined} aria-haspopup="listbox"
      aria-activedescendant={open ? listId + '-' + (active || current.code) : undefined}
      className={compact ? 'ff-nav-icon' : 'ff-language'} value={current.code}
      title={compact ? label + ' · ' + current.name : undefined}
      onKeyDown={onKeyDown} onClick={() => {
        trigger.current.focus({ preventScroll: true });
        setActive(null);
        setOpen(!open);
      }}>
      <Globe size={compact ? 18 : 16} aria-hidden="true" />
      <span lang={current.code} className={compact ? 'sr-only' : undefined}>{current.name}</span>
      {!compact && <ChevronDown className="ff-language-chevron" size={15} aria-hidden="true" />}
    </button>
    {open && <LanguageList id={listId} label={label} trigger={trigger} selected={current.code}
      active={active} choose={choose} close={close} />}
  </>;

  return mobile ? <span className="order-2 flex shrink-0 items-center justify-between gap-2 px-3 py-2">{label}{control}</span> : control;
}
