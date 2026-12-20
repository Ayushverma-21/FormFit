import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

const useBeforePaint = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function anchorFor(hash) {
  const id = hash.slice(1);
  try {
    return document.getElementById(decodeURIComponent(id));
  } catch {
    return document.getElementById(id);
  }
}

// Keep this inside Suspense, outside the keyed page, so lazy content has
// committed before we measure anchors or restore a history entry.
export default function ScrollManager() {
  const { key, pathname, hash } = useLocation();
  const action = useNavigationType();
  const previousPath = useRef(null);
  const positions = useRef(new Map());

  useBeforePaint(() => {
    if (!('scrollRestoration' in window.history)) return;
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    return () => { window.history.scrollRestoration = previous; };
  }, []);

  useBeforePaint(() => {
    const history = positions.current;
    const saved = action === 'POP' && history.get(key);
    const target = hash && anchorFor(hash);
    const changed = previousPath.current !== pathname;
    previousPath.current = pathname;

    if (saved) {
      window.scrollTo({ ...saved, behavior: 'instant' });
    } else if (target) {
      target.focus({ preventScroll: true });
      target.scrollIntoView?.({ block: 'start', behavior: 'instant' });
    } else if (changed) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }

    // Record while the old document is still full height. Reading scrollY
    // after replacing a long page with a short one can lose the old offset.
    const remember = () => {
      history.set(key, { left: window.scrollX, top: window.scrollY });
    };
    history.delete(key);
    remember();
    if (history.size > 100) history.delete(history.keys().next().value);
    window.addEventListener('scroll', remember, { passive: true });
    return () => window.removeEventListener('scroll', remember);
  }, [key, pathname, hash, action]);

  return null;
}
