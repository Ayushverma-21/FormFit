import { useTranslation } from 'react-i18next';
import { useCookieConsent } from '../../privacy/CookieConsentContext';
import { availableTools, categories, toolName } from './catalog';
import FooterBrand from './FooterBrand';
import FooterLinkGroup from './FooterLinkGroup';
import FooterBottom from './FooterBottom';
import './footer.css';

const featured = availableTools
  .filter(tool => Number.isInteger(tool.footerRank))
  .sort((a, b) => a.footerRank - b.footerRank);

export default function Footer() {
  const { t } = useTranslation('foundation');
  const { openSettings } = useCookieConsent();
  const popular = featured.map(tool => [
    tool.route, tool.slug === 'compress-image-to-kb' ? t('footerExact') : toolName(tool, t),
  ]);

  return (
    <footer className="ff-footer" aria-label={t('footerHeading')}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="ff-footer-grid">
          <FooterBrand />
          <FooterLinkGroup id="popular" title={t('footerPopular')} links={popular} />
          <FooterLinkGroup id="explore" title={t('footerExplore')} links={[
            ...categories.map(category => ['/' + category + '-tools', t(category)]),
            ...availableTools.filter(tool=>tool.mobileOnly).map(tool=>[tool.route,toolName(tool,t)]),
            ['/all-tools', t('all')], ['/download',t('getApp')],
          ]} />
          <FooterLinkGroup id="resources" title={t('footerResources')} links={[
            ['/articles', t('footerGuides')], ['/faq', t('footerFaq')],
            ['/about', t('about')], ['/contact', t('contact')],
            ['/editorial-policy', t('footerEditorial')],
          ]} />
          <FooterLinkGroup id="legal" title={t('legalPrivacy')} links={[
            ['/privacy', t('footerPrivacy')], ['/cookie-policy', t('cookies')],
            ['/terms', t('footerTerms')], ['/disclaimer', t('legalDisclaimer')],
            ['/data-retention', t('retention')],
          ]}>
            <button type="button" onClick={openSettings}>{t('cookieSettings')}</button>
          </FooterLinkGroup>
        </div>
        <FooterBottom />
      </div>
    </footer>
  );
}
