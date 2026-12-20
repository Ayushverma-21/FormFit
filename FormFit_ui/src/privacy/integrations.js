// No Google provider script is shipped. Keep ads and mixed GTM containers locked
// until a certified CMP and the container's individual tags have been reviewed.
export const certifiedAdvertising = false;
export const permits = (provider, categories) => ({
  ga: categories.analytics,
  gtm: categories.analytics && categories.marketing && certifiedAdvertising,
  adsense: categories.marketing && certifiedAdvertising,
  fonts: categories.preferences,
})[provider] === true;

let initialized = false;
function googleCommand() {
  (window.dataLayer ||= []).push(arguments);
}
const denied = { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };

function removeCookies(pattern) {
  try {
    const domains = location.hostname.split('.');
    for (const pair of document.cookie.split(';')) {
      const name = pair.split('=')[0].trim();
      if (!pattern.test(name)) continue;
      const paths = location.pathname.split('/');
      for (let i = 1; i <= paths.length; i++) {
        const path = paths.slice(0, i).join('/') || '/';
        const clear = name + '=; Max-Age=0; Path=' + path + '; SameSite=Lax';
        document.cookie = clear;
        for (let j = 0; j < domains.length - 1; j++) document.cookie = clear + '; Domain=' + domains.slice(j).join('.');
      }
    }
  } catch { /* Browser policy may block cookie access. */ }
}

export function applyConsent(categories) {
  if (!initialized) {
    googleCommand('consent', 'default', denied);
    initialized = true;
  }
  googleCommand('consent', 'update', {
    ...denied,
    analytics_storage: permits('ga', categories) ? 'granted' : 'denied',
    ...(permits('adsense', categories) && { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted' }),
  });
  if (!categories.analytics) removeCookies(/^(_ga(_.*)?|_gid|_gat(_.*)?)$/);
  if (!categories.marketing) removeCookies(/^(_gcl_.*|__gads|__gpi|__eoi)$/);
  for (const tag of document.querySelectorAll('[data-formfit-provider]')) {
    if (!permits(tag.dataset.formfitProvider, categories)) tag.remove();
  }
  if (categories.preferences && !document.querySelector('[data-formfit-provider="fonts"]')) {
    const link = document.createElement('link');
    link.dataset.formfitProvider = 'fonts';
    link.rel = 'stylesheet';
    link.referrerPolicy = 'no-referrer';
    link.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Noto+Sans+Devanagari:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap';
    document.head.append(link);
  }
}
