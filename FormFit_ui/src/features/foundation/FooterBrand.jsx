import { ShieldCheck, UserCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import BrandLogo from '../../components/common/BrandLogo';

export default function FooterBrand() {
  const { t } = useTranslation('foundation');
  return (
    <div className="ff-footer-brand">
      <Link className="block w-[168px] max-w-full" to="/" aria-label={'FormFit — ' + t('home')}>
        <BrandLogo full />
      </Link>
      <p className="max-w-sm text-sm leading-[1.6]">{t('footerDescription')}</p>
      <ul className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium leading-5 lg:flex-col">
        <li><ShieldCheck size={16} aria-hidden="true" />{t('footerPrivate')}</li>
        <li><UserCheck size={16} aria-hidden="true" />{t('footerRegistration')}</li>
      </ul>
    </div>
  );
}
