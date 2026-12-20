import { lazy, Suspense, useEffect } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Navigation from '../features/foundation/Navigation';
import Footer from '../features/foundation/Footer';
import { HomePage, ToolDirectory, ComingSoonPage } from '../features/foundation/FoundationPages';
import FAQPage from '../features/foundation/FAQPage';
import ContactPage from '../features/foundation/ContactPage';
import AboutPage from '../features/foundation/AboutPage';
import ArticlesPage, { ArticlePage } from '../features/foundation/ArticlesPage';
import CategoryDirectory from '../features/foundation/CategoryDirectory';
import { categories, foundationTools, fileSizeTools } from '../features/foundation/catalog';
import { studioTools } from '../features/foundation/studioCatalog';
import useDocumentHead from '../hooks/useDocumentHead';
import LegalPage from '../pages/legal/LegalPage';
import { pageMetadata } from '../utils/seoPages';
import ScrollManager from '../components/common/ScrollManager';
import PageTransition from '../components/common/PageTransition';

const PolicyManager = lazy(() => import('../pages/admin/PolicyManager'));
const PhotoResizerPage = lazy(() => import('../pages/image-tools/PhotoResizerPage'));
const BackgroundPage = lazy(() => import('../pages/image-tools/BackgroundPage'));
const ImageStudioPage = lazy(() => import('../pages/image-tools/ImageStudioPage'));
const SignatureResizerPage = lazy(() => import('../pages/image-tools/SignatureResizerPage'));
const ImageCropperPage = lazy(() => import('../pages/image-tools/ImageCropperPage'));
const ImageTransformPage = lazy(() => import('../pages/image-tools/ImageTransformPage'));
const FormatConverterPage = lazy(() => import('../pages/image-tools/FormatConverterPage'));
const PassportPhotoPage = lazy(() => import('../pages/image-tools/PassportPhotoPage'));
const PdfToolPage = lazy(() => import('../pages/pdf-tools/PdfToolPage'));
const DocxPdfPage = lazy(() => import('../pages/pdf-tools/DocxPdfPage'));
const BulkCompressorPage = lazy(() => import('../pages/image-tools/BulkCompressorPage'));
const CompressToKbPage = lazy(() => import('../pages/image-tools/CompressToKbPage'));
const SocialResizerPage = lazy(() => import('../pages/image-tools/SocialResizerPage'));
const UniversalConverterPage = lazy(() => import('../pages/image-tools/UniversalConverterPage'));
const HeicConverterPage = lazy(() => import('../pages/image-tools/HeicConverterPage'));
const WatermarkPage = lazy(() => import('../pages/image-tools/WatermarkPage'));
const PhotoAdjusterPage = lazy(() => import('../pages/image-tools/PhotoAdjusterPage'));
const ExamPhotoSignaturePage = lazy(() => import('../pages/image-tools/ExamPhotoSignaturePage'));

function DirectoryPage() {
  const { t } = useTranslation('foundation');
  useDocumentHead({ title: `${t('all')} | FormFit`, description: t('toolsIntro'), canonicalPath: '/all-tools' });
  return <ToolDirectory standalone />;
}

function NotFound() {
  const { t } = useTranslation('foundation');
  return <section className="mx-auto max-w-3xl px-4 py-20"><h1 className="text-3xl font-bold">404 — {t('notFound')}</h1><Link className="ff-btn-primary mt-6" to="/">{t('home')}</Link></section>;
}

function ToolLoading() {
  const { t } = useTranslation('foundation');
  return <section className="mx-auto max-w-3xl px-4 py-20 text-center"><p className="text-sm text-slate-500">{t('loadingTool', { defaultValue: 'Loading tool…' })}</p></section>;
}

export default function FoundationRoutes() {
  const { t } = useTranslation('foundation');
  const { pathname } = useLocation();
  useEffect(() => {
    let meta = document.querySelector('meta[name="robots"]');
    if (!meta) { meta = document.createElement('meta'); meta.name = 'robots'; document.head.appendChild(meta); }
    let publicOrigin = false;
    try {
      const site = new URL(import.meta.env.VITE_SITE_URL || 'http://localhost:3000');
      publicOrigin = site.protocol === 'https:' && !['localhost', '127.0.0.1', '[::1]'].includes(site.hostname);
    } catch { /* Invalid site configuration must not become indexable. */ }
    meta.content = publicOrigin && pageMetadata(pathname).indexable ? 'index,follow' : 'noindex,follow';
  }, [pathname]);

  // Working browser-local tools. Flat FormFit paths are canonical; the
  // /image-tools/* aliases below mirror common reference-site URLs.
  const toolElements = {
    ...Object.fromEntries(studioTools.map(({ slug }) => [slug, slug === 'white-background' ? <BackgroundPage /> : <ImageStudioPage key={slug} slug={slug} />])),
    'pdf-to-png': <PdfToolPage key="pdf-to-png" mode="render" slug="pdf-to-png" />,
    'pdf-to-gif': <PdfToolPage key="pdf-to-gif" mode="render" slug="pdf-to-gif" />,
    'png-to-pdf': <PdfToolPage mode="images" slug="png-to-pdf" />,
    'photo-resizer': <PhotoResizerPage />,
    'signature-resizer': <SignatureResizerPage />,
    'image-compressor': (
      <PhotoResizerPage
        slug="image-compressor"
        title="Image Compressor"
        description="Compress JPG, PNG, and WebP images to your desired KB range with quality preservation and real byte verification."
        canonicalPath="/image-compressor"
        defaultMaxKb={50}
        compressorOnly
      />
    ),
    'compress-image-to-kb': <CompressToKbPage />,
    'bulk-image-compressor': <BulkCompressorPage />,
    'passport-photo-maker': <PassportPhotoPage />,
    'passport-photo-print-sheet': (
      <PassportPhotoPage
        heading={{ en: 'Passport Photo Print Sheet', hi: 'पासपोर्ट फ़ोटो प्रिंट शीट' }}
        intro={{
          en: 'Arrange passport photos on A4, A5 or 4×6 sheets with custom dimensions and DPI, processed on your device. Example dimensions are not official requirements.',
          hi: 'अपने डिवाइस पर कस्टम आयामों और DPI के साथ A4, A5 या 4×6 शीट पर पासपोर्ट फ़ोटो लगाएँ। उदाहरण के आयाम आधिकारिक आवश्यकताएँ नहीं हैं।',
        }}
      />
    ),
    'image-cropper': <ImageCropperPage />,
    'social-media-image-resizer': <SocialResizerPage />,
    'rotate-and-flip-image': <ImageTransformPage mode="both" />,
    'image-rotator': <ImageTransformPage mode="rotate" />,
    'image-flipper': <ImageTransformPage mode="flip" />,
    'photo-adjuster': <PhotoAdjusterPage />,
    'image-watermark': <WatermarkPage />,
    'universal-image-converter': <UniversalConverterPage />,
    'heic-converter': <HeicConverterPage />,
    'jpg-to-png': (
      <FormatConverterPage slug="jpg-to-png" title="JPG to PNG Converter"
        description="Convert JPG/JPEG photos to lossless PNG format in your browser."
        canonicalPath="/jpg-to-png" targetMime="image/png" accept="image/jpeg,image/jpg" />
    ),
    'png-to-jpg': (
      <FormatConverterPage slug="png-to-jpg" title="PNG to JPG Converter"
        description="Convert PNG images to smaller JPG files with customizable background fill."
        canonicalPath="/png-to-jpg" targetMime="image/jpeg" accept="image/png" />
    ),
    'webp-to-jpg': (
      <FormatConverterPage slug="webp-to-jpg" title="WebP to JPG Converter"
        description="Convert WebP images into JPG. Check your application’s accepted formats before submitting."
        canonicalPath="/webp-to-jpg" targetMime="image/jpeg" accept="image/webp" />
    ),
    'jpg-to-webp': (
      <FormatConverterPage slug="jpg-to-webp" title="JPG to WebP Converter"
        description="Convert JPG photos to modern compact WebP format."
        canonicalPath="/jpg-to-webp" targetMime="image/webp" accept="image/jpeg,image/jpg" />
    ),
    'png-to-webp': (
      <FormatConverterPage slug="png-to-webp" title="PNG to WebP Converter"
        description="Convert PNG images to lightweight WebP format."
        canonicalPath="/png-to-webp" targetMime="image/webp" accept="image/png" />
    ),
    'exam-photo-signature': <ExamPhotoSignaturePage />,

    'jpg-to-pdf': <PdfToolPage mode="images" slug="jpg-to-pdf" canonicalPath="/jpg-to-pdf" />,
    'pdf-compressor': <PdfToolPage mode="optimize" slug="pdf-compressor" canonicalPath="/pdf-compressor" />,
    'merge-pdf': <PdfToolPage mode="merge" slug="merge-pdf" canonicalPath="/merge-pdf" />,
    'split-pdf': <PdfToolPage mode="split" slug="split-pdf" canonicalPath="/split-pdf" />,
    'organize-pdf': <PdfToolPage mode="reorder" slug="organize-pdf" canonicalPath="/organize-pdf" />,
    'remove-pdf-pages': <PdfToolPage mode="remove" slug="remove-pdf-pages" canonicalPath="/remove-pdf-pages" />,
    'rotate-pdf': <PdfToolPage mode="rotate" slug="rotate-pdf" canonicalPath="/rotate-pdf" />,
    'pdf-to-jpg': <PdfToolPage mode="render" slug="pdf-to-jpg" canonicalPath="/pdf-to-jpg" />,
    'add-page-numbers': <PdfToolPage mode="number" slug="add-page-numbers" canonicalPath="/add-page-numbers" />,
    'pdf-watermark': <PdfToolPage mode="watermark" slug="pdf-watermark" canonicalPath="/pdf-watermark" />,
    'pdf-page-counter': <PdfToolPage mode="count" slug="pdf-page-counter" canonicalPath="/pdf-page-counter" />,
    'extract-pdf-pages': <PdfToolPage mode="extract" slug="extract-pdf-pages" canonicalPath="/extract-pdf-pages" />,
    'word-to-pdf': <DocxPdfPage key="word-to-pdf" mode="docx-to-pdf" />,
    'pdf-to-word': <DocxPdfPage key="pdf-to-word" mode="pdf-to-docx" />,
  };

  // Reference-style and retained aliases resolve to the same working tools.
  const pdfAliases = {
    '/pdf-merger': toolElements['merge-pdf'],
    '/merge_pdf': toolElements['merge-pdf'],
    '/pdf-splitter': toolElements['split-pdf'],
    '/split_pdf': toolElements['split-pdf'],
    '/compress-pdf': toolElements['pdf-compressor'],
    '/compress_pdf': toolElements['pdf-compressor'],
    '/jpg_to_pdf': toolElements['jpg-to-pdf'],
    '/images-to-pdf': toolElements['jpg-to-pdf'],
    '/multiple-images-to-pdf': toolElements['jpg-to-pdf'],
    '/pdf_to_jpg': toolElements['pdf-to-jpg'],
    '/pdf-to-image': toolElements['pdf-to-jpg'],
    '/remove-pages': toolElements['remove-pdf-pages'],
    '/rotate_pdf': toolElements['rotate-pdf'],
    '/pdf-page-rotator': toolElements['rotate-pdf'],
    '/pdf-page-reordering': toolElements['organize-pdf'],
    '/pdf-page-reorder': toolElements['organize-pdf'],
    '/pdf-page-extractor': toolElements['extract-pdf-pages'],
    '/add_pdf_page_number': toolElements['add-page-numbers'],
    '/pdf_add_watermark': toolElements['pdf-watermark'],
    '/docx-to-pdf': toolElements['word-to-pdf'],
    '/pdf-to-docx': toolElements['pdf-to-word'],
  };

  const comingSoonTools = foundationTools.filter((tool) => tool.status === 'coming-soon');

  // Reference-style nested aliases -> canonical flat FormFit element.
  const nestedAliases = {
    compressor: toolElements['image-compressor'],
    'compress-to-kb': toolElements['compress-image-to-kb'],
    'bulk-compressor': toolElements['bulk-image-compressor'],
    resizer: toolElements['photo-resizer'],
    cropper: toolElements['image-cropper'],
    'social-resizer': toolElements['social-media-image-resizer'],
    'passport-photo': toolElements['passport-photo-maker'],
    'signature-resizer': toolElements['signature-resizer'],
    'exam-photo-signature': toolElements['exam-photo-signature'],
    'passport-print-sheet': toolElements['passport-photo-print-sheet'],
    'jpg-to-png': toolElements['jpg-to-png'],
    'png-to-jpg': toolElements['png-to-jpg'],
    'webp-to-jpg': toolElements['webp-to-jpg'],
    'jpg-to-webp': toolElements['jpg-to-webp'],
    converter: toolElements['universal-image-converter'],
    'heic-converter': toolElements['heic-converter'],
    watermark: toolElements['image-watermark'],
    'photo-adjuster': toolElements['photo-adjuster'],
    'rotate-flip': toolElements['rotate-and-flip-image'],
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navigation />
      <main id="main" className="flex-1">
        <Suspense fallback={<ToolLoading />}>
          <ScrollManager />
          <PageTransition key={pathname}>
            <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/all-tools" element={<DirectoryPage />} />
            {categories.map(category => <Route key={category} path={'/' + category + '-tools'} element={<CategoryDirectory category={category} />} />)}
            <Route path="/bulk-resize" element={<Navigate to="/bulk-image-resizer" replace />} />
            {Object.entries(toolElements).map(([slug, element]) => (
              <Route key={slug} path={`/${slug}`} element={element} />
            ))}
            {fileSizeTools.map((preset) => (
              <Route
                key={preset.route}
                path={preset.route}
                element={
                  <PhotoResizerPage
                    slug={preset.route.slice(1)}
                    title={t('sizeToolTitle', { size: preset.size })}
                    description={t('sizeToolDescription', { size: preset.size })}
                    canonicalPath={preset.route}
                    defaultMaxKb={preset.kb}
                  />
                }
              />
            ))}
            {comingSoonTools.map((tool) => (
              <Route key={tool.slug} path={`/${tool.slug}`} element={<ComingSoonPage tool={tool} />} />
            ))}
            {Object.entries(nestedAliases).map(([slug, element]) => (
              <Route key={slug} path={`/image-tools/${slug}`} element={element} />
            ))}
            {Object.entries(pdfAliases).map(([path, element]) => (
              <Route key={path} path={path} element={element} />
            ))}
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/admin/privacy" element={<PolicyManager />} />
            <Route path="/faq" element={<FAQPage />} />
            <Route path="/articles" element={<ArticlesPage />} />
            <Route path="/articles/:slug" element={<ArticlePage />} />
            <Route path="*" element={<NotFound />} />
            {['/privacy', '/terms', '/cookie-policy', '/disclaimer', '/data-retention', '/editorial-policy'].map((path) => <Route key={path} path={path} element={<LegalPage />} />)}
          </Routes>
          </PageTransition>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
