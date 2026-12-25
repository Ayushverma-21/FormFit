import { lazy, Suspense, useEffect, useRef, useState, Component } from 'react';
import { MessageCircle, LoaderCircle } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useCookieConsent } from '../../privacy/CookieConsentContext';
import './chat.css';

const Panel = lazy(() => import('./ChatbotPanel'));
class PanelBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return <a className="fixed bottom-24 right-6 z-40 ff-btn-secondary" href="/contact">
      {this.props.hi ? 'चैट उपलब्ध नहीं है। संपर्क करें' : 'Chat unavailable. Contact FormFit'}
    </a>;
  }
}

export default function ChatbotWidget() {
  const [open,setOpen] = useState(false);
  const [started,setStarted] = useState(false);
  const button = useRef(null);
  const { pathname } = useLocation();
  const { i18n } = useTranslation();
  const hi = i18n.resolvedLanguage === 'hi';
  const { decided, editing } = useCookieConsent();
  const visible = decided && !editing;
  useEffect(() => {
    if (!visible || open) return;
    const el = button.current;
    let frame;
    function place() {
      const base = innerWidth < 480 ? 14 : 24;
      const rect = el.getBoundingClientRect();
      let y = innerHeight - base - 56;
      const obstacles = document.querySelectorAll('footer .ff-footer-bottom,main button,main input,main textarea,main select,main [download],main .ff-btn-primary,main label.border-dashed');
      for (const node of Array.from(obstacles).reverse()) {
        const box = node.getBoundingClientRect();
        if (box.width && box.right > rect.left - 6 && box.left < rect.right && box.top < y+62 && box.bottom > y-6) y=box.top-66;
      }
      el.style.bottom = 'max(env(safe-area-inset-bottom), '+ Math.round(innerHeight-y-56)+'px)';
      el.style.visibility = y < 70 ? 'hidden' : '';
    }
    function schedule() { cancelAnimationFrame(frame); frame = requestAnimationFrame(place); }
    schedule();
    const observer = typeof ResizeObserver==='function' ? new ResizeObserver(schedule) : null;
    observer?.observe(document.body);
    const mutations = new MutationObserver(schedule);
    const main = document.querySelector('main');
    if (main) mutations.observe(main,{childList:true,subtree:true});
    addEventListener('scroll',schedule,{passive:true});
    addEventListener('resize',schedule);
    return () => {
      observer?.disconnect(); mutations.disconnect(); cancelAnimationFrame(frame);
      removeEventListener('scroll',schedule); removeEventListener('resize',schedule);
    };
  },[visible,open,pathname]);
  const label = hi ? 'FormFit Assistant खोलें' : 'Open FormFit Assistant';
  return <>
    {visible && <button ref={button} type="button" title={label} aria-label={label}
      aria-haspopup="dialog" aria-expanded={open} className="ff-chat-launch" hidden={open}
      onClick={()=>{ setStarted(true);setOpen(true); }}>
      <MessageCircle aria-hidden="true" size={25} />
    </button>}
    {started && <PanelBoundary hi={hi}>
      <Suspense fallback={open && <button className="ff-chat-launch" aria-label={hi?'बंद करें':'Close'} onClick={()=>setOpen(false)}><LoaderCircle className="animate-spin" /></button>}>
        <Panel open={open && visible} close={()=>{setOpen(false);requestAnimationFrame(()=>button.current?.focus({preventScroll:true}));}}
          pathname={pathname} lang={hi?'hi':'en'} />
      </Suspense>
    </PanelBoundary>}
  </>;
}
