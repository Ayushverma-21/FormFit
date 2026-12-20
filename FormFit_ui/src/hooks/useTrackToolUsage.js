import { useCookieConsent } from '../privacy/CookieConsentContext';
import { useCallback } from 'react';
import { publicApi } from '../services/api';

export default function useTrackToolUsage(toolSlug) {
  const { categories } = useCookieConsent();
  return useCallback(
    (success = true) => {
      if (!categories.analytics || !toolSlug || import.meta.env.VITE_USAGE_ANALYTICS_ENABLED !== 'true') return;
      publicApi
        .trackToolUsage({ tool_slug: toolSlug, success })
        .catch(() => {
          // Non-blocking anonymous counter; ignore offline failures
        });
    },
    [toolSlug, categories.analytics]
  );
}
