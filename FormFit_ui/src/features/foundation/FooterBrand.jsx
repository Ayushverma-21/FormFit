import { Mail, ShieldCheck, UserCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import BrandLogo from '../../components/common/BrandLogo';
import { CONTACT_EMAIL } from './content/contactContent';

export default function FooterBrand() {
  const { t } = useTranslation('foundation');
  return (
    <div className="ff-footer-brand">
      <Link className="block w-[168px] max-w-full" to="/" aria-label={'FormFit — ' + t('home')}>
        <BrandLogo full />
      </Link>
      <div className="flex min-w-0 max-w-sm flex-col items-start gap-[18px] text-sm leading-[1.6]">
        <p>{t('footerDescription')}</p>
        <a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex max-w-full items-center gap-2 !duration-[260ms]">
          <Mail size={16} aria-hidden="true" />
          <span>{CONTACT_EMAIL}</span>
        </a>
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium leading-5 lg:flex-col">
        <li><ShieldCheck size={16} aria-hidden="true" />{t('footerPrivate')}</li>
        <li><UserCheck size={16} aria-hidden="true" />{t('footerRegistration')}</li>
      </ul>
    </div>
  );
}
