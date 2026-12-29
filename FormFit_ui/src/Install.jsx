import { useState, useEffect } from 'react';
import { useCookieConsent } from './privacy/CookieConsentContext';
let promptEvent, waiting, justInstalled=false;
const change = () => window.dispatchEvent(new Event('formfit-install'));
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    promptEvent = e;
    change();
  });
  window.addEventListener('appinstalled', () => {
    promptEvent = null;
    justInstalled=true;
    change();
  });
  if (import.meta.env.PROD && navigator.serviceWorker)
    window.addEventListener('load', async () => {
      try {
        const reg = await navigator.serviceWorker.register('/sw.js');
        function check() {
          const next = navigator.serviceWorker.controller ? reg.waiting : null;
          if (waiting !== next) {
            waiting = next;
            change();
          }
        }
        check();
        navigator.serviceWorker.addEventListener('controllerchange', check);
        reg.addEventListener('updatefound', () => reg.installing?.addEventListener('statechange', check));
      } catch (e) {
        console.warn('Offline mode unavailable', e.message);
      }
    });
}
export function useInstall() {
  const [, refresh] = useState(0);
  useEffect(() => {
    const update = () => refresh((n) => n + 1);
    window.addEventListener('formfit-install', update);
    return () => window.removeEventListener('formfit-install', update);
  }, []);
  return {
    installed:
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(display-mode: standalone)').matches ||
        navigator.standalone ||
        justInstalled),
    install: async () => {
      if (!promptEvent) return false;
      const e = promptEvent;
      promptEvent = null;
      await e.prompt();
      await e.userChoice;
      return true;
    },
  };
}
export default function Update() {
  useInstall();
  const { ready, decided, editing } = useCookieConsent();
  const [hide, setHide] = useState(false);
  return waiting && !hide && ready && decided && !editing ? (
    <aside className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-md rounded-xl bg-ff-nav p-4 shadow-xl">
      Update ready. Save your work first.
      <button
        className="ff-btn-primary"
        onClick={() => {
          navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), {
            once: true,
          });
          waiting.postMessage('apply');
        }}
      >
        Reload
      </button>
      <button className="ff-btn-secondary" onClick={() => setHide(true)}>
        Later
      </button>
    </aside>
  ) : null;
}
