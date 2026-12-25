import { useEffect } from 'react';

const SITE_URL = import.meta.env.VITE_SITE_URL || 'http://localhost:3000';

export default function useDocumentHead({ title, description, canonicalPath = '/', ogType = 'website', image = '/formfit-indigo.png' }) {
  useEffect(() => {
    if (title) {
      document.title = title;
    }

    const setMeta = (selector, attrName, attrVal, content) => {
      if (!content) return;
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attrName, attrVal);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMeta('meta[name="description"]', 'name', 'description', description);
    setMeta('meta[property="og:title"]', 'property', 'og:title', title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', description);
    setMeta('meta[property="og:type"]', 'property', 'og:type', ogType);

    const canonicalHref = `${SITE_URL.replace(/\/$/, '')}${canonicalPath}`;
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalHref);
    setMeta('meta[property="og:image"]', 'property', 'og:image', new URL(image, SITE_URL).href);
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalHref);
  }, [title, description, canonicalPath, ogType, image]);
}
