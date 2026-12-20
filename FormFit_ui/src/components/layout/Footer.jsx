import BrandLogo from '../common/BrandLogo';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ShieldCheck } from '../common/icons';

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="mt-16 border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Link to="/" aria-label="FormFit" className="inline-flex shrink-0 items-center rounded-lg">
              <BrandLogo full />
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {t('brand.tagline')}
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-[#16A34A] dark:bg-emerald-950/60">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{t('hero.trustPrivacy')}</span>
            </div>
          </div>

          {/* Popular Tools */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-100">
              {t('footer.toolsCol')}
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li><Link to="/photo-resizer" className="hover:text-[#2563EB]">Photo Resizer</Link></li>
              <li><Link to="/signature-resizer" className="hover:text-[#2563EB]">Signature Resizer</Link></li>
              <li><Link to="/resize-image-to-20kb" className="hover:text-[#2563EB]">Resize Image to 20 KB</Link></li>
              <li><Link to="/passport-photo-maker" className="hover:text-[#2563EB]">Passport Photo Maker</Link></li>
              <li><Link to="/jpg-to-pdf" className="hover:text-[#2563EB]">JPG to PDF</Link></li>
              <li><Link to="/pdf-compressor" className="hover:text-[#2563EB]">PDF Compressor</Link></li>
            </ul>
          </div>

          {/* Exam Presets */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-100">
              {t('footer.examCol')}
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li><Link to="/exam-tools" className="hover:text-[#2563EB]">All Exam Presets</Link></li>
              <li><Link to="/ssc-photo-resizer" className="hover:text-[#2563EB]">SSC Photo Resizer</Link></li>
              <li><Link to="/rrb-photo-resizer" className="hover:text-[#2563EB]">RRB Photo Resizer</Link></li>
              <li><Link to="/up-police-photo-resizer" className="hover:text-[#2563EB]">UP Police Photo Resizer</Link></li>
              <li><Link to="/all-tools" className="hover:text-[#2563EB]">{t('nav.allTools')}</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-100">
              {t('footer.legalCol')}
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li><Link to="/about" className="hover:text-[#2563EB]">{t('footer.about')}</Link></li>
              <li><Link to="/contact" className="hover:text-[#2563EB]">{t('footer.contact')}</Link></li>
              <li><Link to="/privacy-policy" className="hover:text-[#2563EB]">{t('footer.privacy')}</Link></li>
              <li><Link to="/terms" className="hover:text-[#2563EB]">{t('footer.terms')}</Link></li>
              <li><Link to="/cookie-policy" className="hover:text-[#2563EB]">{t('footer.cookies')}</Link></li>
              <li><Link to="/disclaimer" className="hover:text-[#2563EB]">{t('footer.disclaimerLink')}</Link></li>
              <li><Link to="/faq" className="hover:text-[#2563EB]">{t('footer.faq')}</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-200 pt-6 dark:border-slate-800">
          <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {t('footer.disclaimer')}
          </p>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            © {new Date().getFullYear()} {t('footer.copyright')}
          </p>
        </div>
      </div>
    </footer>
  );
}
