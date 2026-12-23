import { forwardRef } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BookOpen, CircleHelp, Mail, MessageSquare, SendHorizontal, Tag, User } from 'lucide-react';
import { CONTACT_EMAIL, contactCopy } from './content/contactContent';

const panel = 'min-w-0 rounded border border-slate-200 bg-white p-6 shadow-sm dark:border-ff-border dark:bg-ff-card sm:p-9';
const caption = 'flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.13em]';
const control = 'mt-2 block w-full rounded-none border-b border-slate-300 bg-transparent py-3 text-base placeholder:text-slate-500 focus:border-primary dark:border-ff-border dark:focus:border-ff-focus dark:placeholder:text-ff-muted';

function Field({ icon: Icon, label, multiline, ...props }) {
  const Input = multiline ? 'textarea' : 'input';
  return (
    <label className={multiline || props.name === 'subject' ? 'sm:col-span-2' : 'min-w-0'}>
      <span className={caption + " text-slate-600 dark:text-ff-heading"}><Icon size={15} aria-hidden="true" />{label}</span>
      <Input className={control} {...props} />
    </label>
  );
}

export function draftHref(data, copy) {
  const subject = data.get('subject').trim() || copy.connectSubject;
  const body = [data.get('message').trim(), '', data.get('name').trim(), data.get('email').trim()].join('\r\n');
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export default forwardRef(function ConnectSection({ home = false }, ref) {
  const { i18n } = useTranslation('foundation');
  const copy = contactCopy[i18n.resolvedLanguage === 'hi' ? 'hi' : 'en'];
  const form = copy.form;
  const id = home ? 'home-lets-connect' : 'lets-connect';
  const Heading = home ? 'h2' : 'h1';
  const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(copy.connectSubject)}`;

  function openDraft(event) {
    event.preventDefault();
    window.location.href = draftHref(new FormData(event.currentTarget), copy);
  }

  return (
    <section id={id} ref={ref} tabIndex={-1} aria-labelledby={id + '-title'}
      className="grid scroll-mt-6 gap-6 p-3 sm:p-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] lg:gap-[6%] lg:py-12">
      <div className={panel + ' flex flex-col'}>
        <div className={caption + " text-slate-600 dark:text-ff-heading"}>
          <span className="mr-2 border border-blue-100 bg-blue-50 p-3 text-blue-600 shadow-sm dark:border-ff-info-border dark:bg-ff-info-bg dark:text-ff-link">
            <MessageSquare size={21} aria-hidden="true" />
          </span>
          {copy.eyebrow}
        </div>
        <Heading id={id + '-title'} className="mt-5 font-serif text-4xl font-bold tracking-tight sm:text-6xl lg:text-5xl xl:text-6xl">{copy.connectTitle}</Heading>
        <p className="mt-5 leading-7 text-slate-600 dark:text-ff-heading">{copy.connectBody}</p>
        <a className="mt-7 flex items-center gap-2 break-all font-medium text-blue-700 hover:underline dark:text-ff-link" href={mailto}>
          <Mail size={17} className="shrink-0" aria-hidden="true" />{CONTACT_EMAIL}
        </a>
        <div className="my-6 flex flex-wrap gap-5">
          <Link className={caption + ' text-blue-700 hover:underline dark:text-ff-link'} to="/faq"><CircleHelp size={16} aria-hidden="true" />{copy.homeFaq}</Link>
          <Link className={caption + ' text-blue-700 hover:underline dark:text-ff-link'} to={home ? '/contact' : '/articles'}><BookOpen size={16} aria-hidden="true" />{home ? copy.homeCta : form.guides}</Link>
        </div>
        <a href={mailto} className="ff-btn-primary mt-auto flex gap-3 rounded p-4 uppercase tracking-widest">
          <Mail size={19} aria-hidden="true" />{copy.connectButton}
        </a>
      </div>
      <form action={mailto} method="post" encType="text/plain" aria-label={form.title} onSubmit={openDraft} className={panel}>
        <div className="grid gap-6 sm:grid-cols-2">
          <Field icon={User} label={form.name} name="name" autoComplete="name" placeholder={form.nameHint} required pattern=".*\S.*" maxLength={80} />
          <Field icon={Mail} label={form.email} name="email" autoComplete="email" type="email" placeholder="you@example.com" required maxLength={254} />
          <Field icon={Tag} label={form.subject} name="subject" placeholder={form.subjectHint} maxLength={120} />
          <Field icon={MessageSquare} label={form.message} name="message" multiline rows={4} placeholder={form.messageHint} required maxLength={1000}
            onChange={event => event.target.setCustomValidity(event.target.value.trim() ? '' : form.messageHint)} />
        </div>
        <button type="submit" className="ff-btn-primary mt-7 items-stretch gap-0 overflow-hidden rounded border border-primary-dark p-0 text-xs font-bold uppercase tracking-widest">
          <span className="self-center px-5 py-4">{form.action}</span>
          <span className="grid w-12 place-items-center bg-primary-dark"><SendHorizontal size={17} aria-hidden="true" /></span>
        </button>
        <p className="mt-3 text-sm leading-5 text-slate-600 dark:text-ff-heading">{form.note}</p>
      </form>
    </section>
  );
});
