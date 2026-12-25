import { forwardRef, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BookOpen, CircleHelp, LoaderCircle, Mail, MessageSquare, SendHorizontal, Tag, User } from 'lucide-react';
import { validateContact } from '../../../shared/contact';
import { CONTACT_EMAIL, contactCopy } from './content/contactContent';

const panel = 'min-w-0 rounded-2xl border border-ff-border bg-ff-card p-6 shadow-[var(--ff-shadow-card)] sm:p-9';
const caption = 'flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.13em]';
const control = 'mt-2 block w-full rounded-none border-b border-ff-input-border bg-transparent py-3 text-base text-ff-heading placeholder:text-ff-muted';

function Field({ icon: Icon, label, multiline, error, ...props }) {
  const Input = multiline ? 'textarea' : 'input';
  const id = useId();
  return (
    <label className={multiline || props.name === 'subject' ? 'sm:col-span-2' : 'min-w-0'}>
      <span className={caption + ' text-ff-muted'}><Icon size={15} aria-hidden="true" />{label}</span>
      <Input className={control} aria-invalid={error ? true : undefined} aria-describedby={error ? id : undefined} {...props} />
      {error && <span id={id} className="mt-1 block text-sm text-ff-error">{error}</span>}
    </label>
  );
}

export default forwardRef(function ConnectSection({ home = false }, ref) {
  const { i18n } = useTranslation('foundation');
  const copy = contactCopy[i18n.resolvedLanguage === 'hi' ? 'hi' : 'en'];
  const form = copy.form;
  const id = home ? 'home-lets-connect' : 'lets-connect';
  const Heading = home ? 'h2' : 'h1';
  const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(copy.connectSubject)}`;

  const [state, setState] = useState('action');
  const [errors, setErrors] = useState({});
  const inFlight = useRef(false);
  const started = useRef(null);
  const sending = state === 'sending';

  function edit(event) {
    started.current = null;
    setState('action');
    const name = event.target.name;
    if (errors[name]) setErrors(previous => ({ ...previous, [name]: undefined }));
  }

  async function submit(event) {
    event.preventDefault();
    if (inFlight.current || state === 'sent') return;
    const node = event.currentTarget;
    const input = Object.fromEntries(new FormData(node));
    const { errors: invalid } = validateContact(input);
    setErrors(invalid);
    const first = Object.keys(invalid)[0];
    if (first) {
      node.elements.namedItem(first).focus();
      return;
    }
    inFlight.current = true;
    started.current ??= Date.now();
    setState('sending');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST', signal: controller.signal,
        headers: { 'Content-Type': 'application/json', 'X-Contact-Start': String(started.current) },
        body: JSON.stringify(input),
      });
      if (response.status === 429) return setState('limited');
      const result = await response.json();
      if (response.status === 202 && result.code === 'accepted' && result.reference) {
        node.reset();
        started.current = null;
        setState('sent');
      } else {
        if (response.status === 422 && result.errors) setErrors(result.errors);
        setState(result.code === 'configuration' ? 'configuration' : 'failed');
      }
    } catch {
      setState('failed');
    } finally {
      clearTimeout(timeout);
      inFlight.current = false;
    }
  }

  return (
    <section id={id} ref={ref} tabIndex={-1} aria-labelledby={id + '-title'}
      className="grid scroll-mt-6 gap-6 p-3 sm:p-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] lg:gap-[6%] lg:py-12">
      <div className={panel + ' flex flex-col'}>
        <div className={caption + ' text-ff-muted'}>
          <span className="mr-2 border border-ff-info-border bg-ff-info-bg p-3 text-ff-link">
            <MessageSquare size={21} aria-hidden="true" />
          </span>
          {copy.eyebrow}
        </div>
        <Heading id={id + '-title'} className="mt-5 font-serif text-4xl font-bold tracking-tight sm:text-6xl lg:text-5xl xl:text-6xl">{copy.connectTitle}</Heading>
        <p className="mt-5 leading-7 text-ff-muted">{copy.connectBody}</p>
        <a className="mt-7 flex items-center gap-2 break-all font-medium text-ff-link hover:underline" href={mailto}>
          <Mail size={17} className="shrink-0" aria-hidden="true" />{CONTACT_EMAIL}
        </a>
        <div className="my-6 flex flex-wrap gap-5">
          <Link className={caption + ' text-ff-link hover:underline'} to="/faq"><CircleHelp size={16} aria-hidden="true" />{copy.homeFaq}</Link>
          <Link className={caption + ' text-ff-link hover:underline'} to={home ? '/contact' : '/articles'}><BookOpen size={16} aria-hidden="true" />{home ? copy.homeCta : form.guides}</Link>
        </div>
        <a href={mailto} className="ff-btn-primary mt-auto flex gap-3 rounded-xl p-4 uppercase tracking-widest">
          <Mail size={19} aria-hidden="true" />{copy.connectButton}
        </a>
      </div>
      <form action="/api/contact" method="post" noValidate aria-label={form.title} onSubmit={submit} onChange={edit} className={panel}>
        <input name="website" type="text" className="hidden" autoComplete="off" tabIndex={-1} aria-hidden="true" />
        <fieldset className="grid min-w-0 gap-6 sm:grid-cols-2" disabled={sending}>
          <Field icon={User} label={form.name} name="name" error={errors.name && form.errors.name} autoComplete="name" placeholder={form.nameHint} required minLength={2} maxLength={100} />
          <Field icon={Mail} label={form.email} name="email" error={errors.email && form.errors.email} autoComplete="email" type="email" placeholder="you@example.com" required maxLength={254} />
          <Field icon={Tag} label={form.subject} name="subject" error={errors.subject && form.errors.subject} placeholder={form.subjectHint} maxLength={150} />
          <Field icon={MessageSquare} label={form.message} name="message" error={errors.message && form.errors.message} multiline rows={4} placeholder={form.messageHint} required minLength={10} maxLength={3000} />
        </fieldset>
        <button type="submit" disabled={sending || state === 'sent'} aria-busy={sending} className="ff-btn-primary mt-7 max-w-full items-stretch gap-0 overflow-hidden rounded-xl border border-ff-button p-0 text-xs font-bold uppercase tracking-widest">
          <span className="self-center px-5 py-4">{form[state] || form.retry}</span>
          <span className="grid w-12 shrink-0 place-items-center bg-ff-button-hover text-ff-button-ink">{sending ? <LoaderCircle size={17} className="animate-spin" aria-hidden="true" /> : <SendHorizontal size={17} aria-hidden="true" />}</span>
        </button>
        <p className="mt-3 text-sm leading-5 text-ff-muted">{form.note}</p>
        <div role="status" className={state === 'sent' ? 'text-ff-link' : 'text-ff-error'}>
          {form.status[state] && <p className="mt-3 text-sm">{form.status[state]}</p>}
        </div>
      </form>
    </section>
  );
});
