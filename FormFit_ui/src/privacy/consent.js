export const consentKey = 'formfit_cookie_consent';
export const day = 86400000;
export const schemaVersion = 1;
export const fallback = { days: 180, version: '0', policies: {}, registry: [] };
export const optional = ['preferences', 'analytics', 'marketing'];
export const categoryNames = {
  en: { necessary: 'Strictly necessary', preferences: 'Preferences', analytics: 'Analytics', marketing: 'Marketing and advertising' },
  hi: { necessary: 'अत्यावश्यक', preferences: 'पसंद', analytics: 'विश्लेषण', marketing: 'मार्केटिंग और विज्ञापन' },
};
export const choices = enabled => ({ necessary: true, preferences: enabled, analytics: enabled, marketing: enabled });
export const policyVersion = config => 'formfit-1/' + config.version;
export const apiRoot = (import.meta.env.VITE_API_BASE_URL || '/api/v1').replace(/\/$/, '') + '/compliance';

export function makeConsent(selected, config, now = Date.now()) {
  return {
    schemaVersion, policyVersion: policyVersion(config), timestamp: now, expiresAt: now + config.days * day,
    categories: { necessary: true, ...Object.fromEntries(optional.map(key => [key, selected[key] === true])) },
  };
}

export function readConsent(config, now = Date.now()) {
  try {
    const data = JSON.parse(localStorage.getItem(consentKey));
    if (data?.schemaVersion === schemaVersion && data.policyVersion === policyVersion(config)
        && Number.isSafeInteger(data.timestamp) && data.timestamp <= now
        && data.expiresAt === data.timestamp + config.days * day && data.expiresAt > now
        && data.categories?.necessary === true && optional.every(key => typeof data.categories[key] === 'boolean')) return data;
  } catch { /* Missing storage and malformed records grant nothing. */ }
  return null;
}

export function persistConsent(record) {
  try {
    if (record) localStorage.setItem(consentKey, JSON.stringify(record));
    else localStorage.removeItem(consentKey);
    return true;
  } catch {
    try { localStorage.removeItem(consentKey); } catch { /* Restricted storage. */ }
    return false;
  }
}
