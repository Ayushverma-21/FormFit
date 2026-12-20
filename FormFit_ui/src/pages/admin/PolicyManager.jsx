import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { apiRoot, categoryNames } from '../../privacy/consent';
import { useCookieConsent } from '../../privacy/CookieConsentContext';
import { legalContent } from '../legal/content';
import PolicyText from '../legal/PolicyText';
import useDocumentHead from '../../hooks/useDocumentHead';

const field = 'mt-1 block w-full min-w-0 rounded-lg border border-slate-300 bg-white p-2 text-sm dark:border-slate-600 dark:bg-slate-800';
const box = 'space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900';
const primary = 'rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50';
const secondary = 'ff-btn-secondary';
const endpoint = apiRoot + '/manage';
const categories = ['necessary', 'preferences', 'analytics', 'marketing'];

function starter(slug, state) {
  const original = legalContent['/' + slug];
  const last = state?.versions.find(v => v.slug === slug && v.published_at);
  return { slug, effective: new Date().toISOString().slice(0, 10),
    en: last?.en ?? original.en[1].join('\n\n'), hi: last?.hi ?? original.hi[1].join('\n\n') };
}

async function request(path = '', method = 'GET', data) {
  const response = await fetch(endpoint + path, {
    method, credentials: 'include', cache: 'no-store', referrerPolicy: 'origin',
    headers: method === 'GET' ? {} : { 'Content-Type': 'application/json', 'X-CSRF-Token': 'formfit-policy' },
    body: data ? JSON.stringify(data) : undefined,
  });
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}

export default function PolicyManager() {
  const { i18n } = useTranslation();
  const lang = i18n.resolvedLanguage === 'hi' ? 'hi' : 'en';
  const tr = (en, hi) => lang === 'hi' ? hi : en;
  const { refresh } = useCookieConsent();
  const [state, setState] = useState(null);
  const [draft, setDraft] = useState(null);
  const [entry, setEntry] = useState({});
  const [preview, setPreview] = useState('en');
  const [busy, setBusy] = useState(true);
  const [message, setMessage] = useState('');
  const title = tr('Privacy & Compliance', 'गोपनीयता और अनुपालन');
  useDocumentHead({ title: title + ' | FormFit', canonicalPath: '/admin/privacy', description: title });

  function load(snapshot) {
    setState(snapshot);
    setDraft(snapshot ? starter('privacy', snapshot) : null);
    setEntry({});
  }
  useEffect(() => {
    let current = true;
    request().then(snapshot => { if (current) load(snapshot); })
      .catch(error => { if (current && error.message !== '401') setMessage('API unavailable'); })
      .finally(() => { if (current) setBusy(false); });
    return () => { current = false; };
  }, []);

  async function run(action) {
    setBusy(true);
    setMessage('');
    try {
      await action();
    } catch (error) {
      if (error.message === '401') load(null);
      setMessage(error.message === '409'
        ? tr('Version conflict. Copy your edits and reload.', 'संस्करण बदला है। बदलाव कॉपी करके पेज फिर खोलें।')
        : tr('Request failed. Check access and input.', 'अनुरोध विफल। अनुमति और जानकारी जाँचें।'));
    } finally { setBusy(false); }
  }

  function change(command) {
    if (['publish', 'delete', 'unregister'].includes(command.action)
        && !window.confirm(tr('Confirm this policy change?', 'नीति में बदलाव की पुष्टि करें?'))) return;
    run(async () => {
      const next = await request('', 'POST', { ...command, revision: state.revision });
      setState(next);
      if (command.action === 'draft') {
        const saved = next.versions.find(v => command.id ? v.id === command.id : v.slug === command.slug);
        setDraft(saved);
      } else if (command.id === draft.id && command.id) setDraft(starter(draft.slug, next));
      if (['register','unregister'].includes(command.action)) setEntry({});
      setMessage(tr('Saved', 'सहेजा गया'));
      await refresh();
    });
  }

  const update = event => setDraft({ ...draft, [event.target.name]: event.target.value });
  const versions = state?.versions.filter(v => v.slug === draft.slug) || [];
  const saveDraft = event => {
    event.preventDefault();
    const { id, effective, slug, en, hi } = draft;
    change({ action: 'draft', id, effective, slug, en, hi });
  };
  return <section className="mx-auto max-w-5xl space-y-5 px-4 py-10">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-bold">{title}</h1>
      {state && <button className={secondary} disabled={busy} onClick={() => run(async () => {
        await request('/session', 'DELETE'); load(null);
      })}>{tr('Sign out', 'साइन आउट')}</button>}
    </div>
    <p role="status">{busy ? tr('Loading…', 'लोड हो रहा है…') : message}</p>
    {!state ? <form className={box + ' mx-auto max-w-md'} onSubmit={event => {
      event.preventDefault();
      const data = Object.fromEntries(new FormData(event.currentTarget));
      event.currentTarget.reset();
      run(async () => { await request('/session', 'POST', data); load(await request()); });
    }}>
      <label className="block">{tr('Admin email', 'व्यवस्थापक ईमेल')}<input required autoComplete="username" name="email" type="email" className={field} /></label>
      <label className="block">{tr('Password', 'पासवर्ड')}<input required autoComplete="current-password" name="password" type="password" className={field} /></label>
      <button disabled={busy} className={primary}>{tr('Sign in', 'साइन इन')}</button>
    </form> : <fieldset disabled={busy} className="min-w-0 space-y-5">
      <form className={box} onSubmit={saveDraft}>
        <div className="grid gap-3 sm:grid-cols-2">
          <label>{tr('Policy', 'नीति')}<select className={field} value={draft.slug} onChange={e => setDraft(starter(e.target.value, state))}>
            {Object.entries(legalContent).map(([path, doc]) => <option key={path} value={path.slice(1)}>{doc[lang][0]}</option>)}
          </select></label>
          <label>{tr('Effective date (UTC)', 'प्रभावी दिनांक (UTC)')}<input name="effective" type="date" className={field} required value={draft.effective} onChange={update} /></label>
        </div>
        <p>{tr('Use ## for headings. Each other line is plain text.', 'शीर्षक के लिए ## लिखें। बाकी पंक्तियाँ सादा पाठ हैं।')}</p>
        <div className="grid gap-3 md:grid-cols-2">
          {['en','hi'].map(key => <label key={key}>{key === 'en' ? 'English' : 'हिन्दी'}
            <textarea lang={key} className={field} name={key} rows={10} maxLength={30000} required value={draft[key]} onChange={update} />
          </label>)}
        </div>
        <div className="flex flex-wrap gap-2">
          <button className={primary}>{tr('Save draft', 'ड्राफ़्ट सहेजें')} {draft.number && 'v' + draft.number}</button>
          <button type="button" className={secondary} onClick={() => setDraft(starter(draft.slug, state))}>{tr('New version', 'नया संस्करण')}</button>
        </div>
        <details>
          <summary className="cursor-pointer font-semibold">{tr('Preview', 'पूर्वावलोकन')}</summary>
          <select aria-label={tr('Preview language', 'पूर्वावलोकन भाषा')} className={field + ' mb-3'} value={preview} onChange={e => setPreview(e.target.value)}>
            <option value="en">English</option><option value="hi">हिन्दी</option>
          </select>
          <PolicyText text={draft[preview]} />
        </details>
      </form>
      <section className={box}>
        <h2 className="text-xl font-bold">{tr('Version history', 'संस्करण इतिहास')}</h2>
        {versions.map(v => <details key={v.id}>
          <summary className="cursor-pointer">v{v.number} · {v.effective} · {v.published_at ? tr('Published','प्रकाशित') : tr('Draft','ड्राफ़्ट')}</summary>
          <PolicyText text={v[lang]} />
          <div className="mt-3 flex flex-wrap gap-2">
            <button className={secondary} onClick={() => setDraft(v.published_at ? { ...starter(v.slug, state), en:v.en, hi:v.hi } : v)}>{v.published_at ? tr('Copy into new draft','नया ड्राफ़्ट बनाएँ') : tr('Edit','संपादन')}</button>
            {!v.published_at && <>
              <button className={primary} onClick={() => change({action:'publish', id:v.id})}>{tr('Publish saved version','सहेजा संस्करण प्रकाशित करें')}</button>
              <button className={secondary} onClick={() => change({action:'delete', id:v.id})}>{tr('Delete draft','ड्राफ़्ट हटाएँ')}</button>
            </>}
          </div>
        </details>)}
      </section>
      <form className={box} onSubmit={e => { e.preventDefault(); change({action:'configure',days:Number(e.currentTarget.elements.days.value)}); }}>
        <label className="block">{tr('Consent duration in days (1–365)', 'सहमति अवधि दिनों में (1–365)')}
          <input className={field} name="days" type="number" min="1" max="365" required defaultValue={state.days} /></label>
        <button className={secondary}>{tr('Save and renew consent','सहेजें और फिर सहमति माँगें')}</button>
      </form>
      <section className={box}>
        <h2 className="text-xl font-bold">{tr('Additional cookie registry', 'अतिरिक्त कुकी रजिस्टर')}</h2>
        <form className="grid gap-3 sm:grid-cols-2" onSubmit={e => { e.preventDefault(); change({action:'register',...Object.fromEntries(new FormData(e.currentTarget))}); }}>
          {Object.entries({name:tr('Name','नाम'),lifetime:tr('Lifetime','अवधि'),en:'Purpose (English)',hi:'उद्देश्य (हिन्दी)'}).map(([key,label]) =>
            <label key={key}>{label}<input required name={key} className={field} value={entry[key] || ''} onChange={e => setEntry({...entry,[key]:e.target.value})} /></label>)}
          <select className={field} aria-label={tr('Category','श्रेणी')} name="category" value={entry.category || 'necessary'} onChange={e => setEntry({...entry,category:e.target.value})}>
            {categories.map(key => <option key={key} value={key}>{categoryNames[lang][key]}</option>)}
          </select>
          <button className={secondary}>{tr('Save entry','प्रविष्टि सहेजें')}</button>
        </form>
        {state.registry.map(row => <div key={row.name} className="flex flex-wrap gap-3 break-all">
          {row.name}
          <button className="underline" onClick={() => setEntry(row)}>{tr('Edit','संपादन')}</button>
          <button className="underline" onClick={() => change({action:'unregister',name:row.name})}>{tr('Remove','हटाएँ')}</button>
        </div>)}
      </section>
      <section className={box}>
        <h2 className="text-xl font-bold">{tr('Latest audit events','हाल की गतिविधियाँ')}</h2>
        {state.audit.map((row,i) => <p key={i} className="break-all text-sm">{row.at} · {row.actor} · {row.action} · {JSON.stringify(row.details)}</p>)}
      </section>
    </fieldset>}
  </section>;
}
