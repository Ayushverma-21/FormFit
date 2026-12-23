import { useCookieConsent } from '../../privacy/CookieConsentContext';
import { permits } from '../../privacy/integrations';
import { useEffect, useRef } from 'react';

const ADSENSE_ENABLED = import.meta.env.VITE_ADSENSE_ENABLED === 'true';
const PUBLISHER_ID = import.meta.env.VITE_ADSENSE_PUBLISHER_ID || '';

const SIZE_CLASSES = {
  banner: 'min-h-[90px] w-full',
  rectangle: 'min-h-[250px] w-full',
  sidebar: 'min-h-[280px] w-full',
};

export default function AdSlot({ slotId = '', variant = 'banner', label = 'Advertisement', className = '' }) {
  const { categories } = useCookieConsent();
  const allowed = permits('adsense', categories);
  const adRef = useRef(null);

  useEffect(() => {
    if (!allowed || !ADSENSE_ENABLED || !PUBLISHER_ID || !slotId) return;
    try {
      if (window.adsbygoogle && adRef.current) {
        window.adsbygoogle.push({});
      }
    } catch {
      // Ignore AdSense runtime push errors
    }
  }, [slotId, allowed]);

  if (!allowed || !ADSENSE_ENABLED || !PUBLISHER_ID) {
    // Reserved, unobtrusive placeholder only when explicitly enabled, or clean zero-clutter container in dev
    if (import.meta.env.DEV) {
      return (
        <aside
          aria-label="Advertisement slot placeholder"
          className={`flex items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-3 text-xs text-slate-400 dark:border-ff-border dark:bg-ff-card/50 dark:text-ff-muted ${SIZE_CLASSES[variant] || SIZE_CLASSES.banner} ${className}`}
        >
          <span>{label} (AdSense disabled until approval)</span>
        </aside>
      );
    }
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      className={`overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-ff-border dark:bg-ff-card ${SIZE_CLASSES[variant] || SIZE_CLASSES.banner} ${className}`}
    >
      <div className="px-2 pt-1 text-[10px] uppercase tracking-wider text-slate-400 dark:text-ff-muted">{label}</div>
      <ins
        ref={adRef}
        className="adsbygoogle block"
        style={{ display: 'block' }}
        data-ad-client={PUBLISHER_ID}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
