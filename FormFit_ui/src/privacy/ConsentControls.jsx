import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Cookie, X } from 'lucide-react';
import { choices } from './consent';
import { useCookieConsent } from './CookieConsentContext';

const button = 'min-h-10 rounded-xl border border-ff-outline-border bg-ff-card px-3 py-2 text-sm font-semibold text-ff-heading hover:border-ff-border-hover hover:text-ff-link focus-visible:ring-2 focus-visible:ring-ff-focus';
const copy = {
  en: {
    title: 'Your privacy choices', settings: 'Cookie Settings',
    body: 'We store your choice on this device. Optional preferences remember your settings and load Google Fonts. Analytics and advertising are currently off. All free tools work if you reject.',
    accept: 'Accept All', reject: 'Reject All', customize: 'Customize Preferences', save: 'Save Preferences',
    privacy: 'Privacy Policy', cookies: 'Cookie Policy', close: 'Close', warning: 'Storage is unavailable. Your choice applies to this tab only.',
    necessary: ['Strictly Necessary Cookies', 'Always on. Stores your consent choice.'],
    preferences: ['Preference Cookies', 'Remember language and theme on this device and request fonts from Google.'],
    analytics: ['Analytics Cookies', 'Would allow measurement of tool usage. No analytics service is active.'],
    marketing: ['Marketing and Advertising Cookies', 'Would allow advertising technologies. Ads remain disabled pending provider review.'],
  },
  hi: {
    title: 'आपकी गोपनीयता', settings: 'कुकी सेटिंग',
    body: 'हम आपका निर्णय इसी डिवाइस पर रखते हैं। वैकल्पिक पसंद आपकी सेटिंग याद रखती हैं और Google Fonts लोड करती हैं। विश्लेषण और विज्ञापन अभी बंद हैं। मना करने पर भी सभी मुफ़्त टूल चलते हैं।',
    accept: 'सभी स्वीकार करें', reject: 'सभी अस्वीकार करें', customize: 'पसंद चुनें', save: 'पसंद सहेजें',
    privacy: 'गोपनीयता नीति', cookies: 'कुकी नीति', close: 'बंद करें', warning: 'स्टोरेज उपलब्ध नहीं है। निर्णय केवल इस टैब में लागू है।',
    necessary: ['अत्यावश्यक कुकी', 'हमेशा चालू। आपकी सहमति याद रखती है।'],
    preferences: ['पसंद की कुकी', 'भाषा और थीम याद रखें और Google से फ़ॉन्ट लोड करें।'],
    analytics: ['विश्लेषण की कुकी', 'टूल के उपयोग को मापने की अनुमति। अभी कोई विश्लेषण सेवा चालू नहीं है।'],
    marketing: ['मार्केटिंग और विज्ञापन कुकी', 'विज्ञापन तकनीकों की अनुमति। समीक्षा पूरी होने तक विज्ञापन बंद हैं।'],
  },
};

function Actions({ labels, children }) {
  const { save } = useCookieConsent();
  return (
    <div className="grid grid-cols-2 gap-2">
      <button className={button} onClick={() => save(choices(true))}>{labels.accept}</button>
      <button className={button} onClick={() => save(choices(false))}>{labels.reject}</button>
      {children}
    </div>
  );
}

function Preferences({ labels }) {
  const { categories, save, closeSettings, volatile } = useCookieConsent();
  const [selected, setSelected] = useState(categories);
  const dialog = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    const el = dialog.current;
    if (el.showModal) el.showModal();
    else el.setAttribute('open', '');
    el.querySelector('button').focus();
    return () => {
      el.close?.();
      if (previous?.isConnected) previous.focus();
    };
  }, []);
  return (
    <dialog ref={dialog} aria-labelledby="cookie-title" aria-modal="true"
      onCancel={event => { event.preventDefault(); closeSettings(); }}
      onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); closeSettings(); } }}
      className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto overscroll-contain rounded-2xl border border-ff-border bg-ff-card p-5 text-ff-heading shadow-[var(--ff-shadow-popover)] backdrop:bg-ff-scrim/60">
      <div className="flex items-center justify-between gap-2">
        <h2 id="cookie-title" className="text-xl font-bold">{labels.settings}</h2>
        <button className="rounded-lg p-2 hover:bg-ff-hover" aria-label={labels.close} onClick={closeSettings}><X size={19} /></button>
      </div>
      {volatile && <p role="status">{labels.warning}</p>}
      <div className="mb-4 divide-y divide-ff-divider">
        {Object.keys(selected).map(key => (
          <label key={key} className="flex items-start justify-between gap-3 py-3">
            <span>
              <span className="block font-semibold">{labels[key][0]}</span>
              <span id={'help-' + key} className="mt-1 block text-sm leading-5 text-ff-muted">{labels[key][1]}</span>
            </span>
            <input type="checkbox" role="switch" aria-label={labels[key][0]} aria-describedby={'help-' + key}
              checked={selected[key]} disabled={key === 'necessary'}
              onChange={event => setSelected({ ...selected, [key]: event.target.checked })}
              className="mt-1 h-6 w-11 shrink-0 cursor-pointer appearance-none rounded-full bg-ff-input-border p-1 before:block before:h-4 before:w-4 before:rounded-full before:bg-ff-card checked:bg-ff-button checked:before:translate-x-5 focus-visible:ring-2 focus-visible:ring-ff-focus focus-visible:ring-offset-2 focus-visible:ring-offset-ff-bg disabled:cursor-default disabled:opacity-70" />
          </label>
        ))}
      </div>
      <Actions labels={labels}>
        <button className="col-span-2 rounded-xl bg-ff-button px-4 py-3 text-sm font-semibold text-ff-button-ink hover:bg-ff-button-hover" onClick={() => save(selected)}>{labels.save}</button>
      </Actions>
    </dialog>
  );
}

export default function ConsentControls() {
  const { i18n } = useTranslation();
  const labels = copy[i18n.resolvedLanguage] || copy.en;
  const { ready, decided, editing, openSettings, volatile } = useCookieConsent();
  if (!ready) return null;
  return <>
    {!decided && (
      <aside aria-label={labels.title} className="fixed inset-x-3 bottom-3 z-50 mx-auto max-h-[55dvh] max-w-4xl overflow-y-auto rounded-2xl border border-ff-border bg-ff-card p-4 text-ff-heading shadow-[var(--ff-shadow-popover)] sm:bottom-5 sm:p-5">
        <div className="grid items-center gap-3 md:grid-cols-[1fr_16rem] md:gap-6">
          <div>
            <h2 className="flex items-center gap-2 font-bold"><Cookie size={19} className="text-ff-link" />{labels.title}</h2>
            <p className="my-2 text-sm leading-5 text-ff-muted">{labels.body}</p>
            <div className="flex flex-wrap gap-x-4 text-sm font-medium text-ff-link underline">
              <Link to="/privacy">{labels.privacy}</Link><Link to="/cookie-policy">{labels.cookies}</Link>
            </div>
          </div>
          <Actions labels={labels}><button className="col-span-2 min-h-9 rounded-lg text-sm font-semibold text-ff-link hover:bg-ff-hover" onClick={openSettings}>{labels.customize}</button></Actions>
        </div>
      </aside>
    )}
    {!decided && <div aria-hidden="true" className="h-[min(55dvh,22rem)] md:h-56" />}
    {editing && <Preferences labels={labels} />}
    {volatile && <p className="p-2 text-center text-sm" role="status">{labels.warning}</p>}
  </>;
}
