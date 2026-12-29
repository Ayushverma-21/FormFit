// Screen dimensions and pointer precision alone also match touch laptops.
export function isPhone(nav = globalThis.navigator) {
  if (!nav || !(nav.maxTouchPoints > 0)) return false;
  const ua = nav.userAgent || '';
  if (/Windows NT|CrOS|iPad|Macintosh|X11/i.test(ua)) return false;
  if (/iPhone|iPod/i.test(ua)) return true;
  if (nav.userAgentData?.mobile === false) return false;
  return /Android/i.test(ua) && (/Mobile/i.test(ua) || nav.userAgentData?.mobile === true);
}
export function availability(tool, t) {
  if (!tool.mobileOnly) return '';
  if (!isPhone()) return t('soon');
  if (!globalThis.isSecureContext || !navigator.mediaDevices?.getUserMedia) return t('scannerNeedsCamera');
  return t('scannerPhone');
}
