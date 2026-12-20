import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import HomePage from '../pages/home/HomePage';
import AllToolsPage from '../pages/home/AllToolsPage';

const PhotoResizerPage = lazy(() => import('../pages/image-tools/PhotoResizerPage'));
const SignatureResizerPage = lazy(() => import('../pages/image-tools/SignatureResizerPage'));
const ImageCropperPage = lazy(() => import('../pages/image-tools/ImageCropperPage'));
const ImageTransformPage = lazy(() => import('../pages/image-tools/ImageTransformPage'));
const FormatConverterPage = lazy(() => import('../pages/image-tools/FormatConverterPage'));
const ExamToolkitPage = lazy(() => import('../pages/exam-tools/ExamToolkitPage'));
const AdminLoginPage = lazy(() => import('../pages/admin/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('../pages/admin/AdminDashboardPage'));
const PassportPhotoPage = lazy(() => import('../pages/image-tools/PassportPhotoPage'));
const PdfToolPage = lazy(() => import('../pages/pdf-tools/PdfToolPage'));
const ImageInspectorPage = lazy(() => import('../pages/image-tools/ImageInspectorPage'));
const DpiCalculatorPage = lazy(() => import('../pages/image-tools/DpiCalculatorPage'));
const ExifViewerPage = lazy(() => import('../pages/image-tools/ExifViewerPage'));
const BulkCompressorPage = lazy(() => import('../pages/image-tools/BulkCompressorPage'));
const CompressToKbPage = lazy(() => import('../pages/image-tools/CompressToKbPage'));
const SocialResizerPage = lazy(() => import('../pages/image-tools/SocialResizerPage'));
const UniversalConverterPage = lazy(() => import('../pages/image-tools/UniversalConverterPage'));
const HeicConverterPage = lazy(() => import('../pages/image-tools/HeicConverterPage'));
const WatermarkPage = lazy(() => import('../pages/image-tools/WatermarkPage'));
const PhotoAdjusterPage = lazy(() => import('../pages/image-tools/PhotoAdjusterPage'));
const ExamPhotoSignaturePage = lazy(() => import('../pages/image-tools/ExamPhotoSignaturePage'));

function LoadingFallback() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#2563EB] border-t-transparent" />
    </div>
  );
}

const NotFoundPage = () => (
  <div className="mx-auto max-w-xl px-4 py-20 text-center">
    <h1 className="text-4xl font-bold text-slate-900 dark:text-white">404</h1>
    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
      The requested page could not be found.
    </p>
  </div>
);

const KB_PRESETS = [
  { kb: 10, path: '/resize-image-to-10kb', label: '10 KB' },
  { kb: 20, path: '/resize-image-to-20kb', label: '20 KB' },
  { kb: 30, path: '/resize-image-to-30kb', label: '30 KB' },
  { kb: 50, path: '/resize-image-to-50kb', label: '50 KB' },
  { kb: 100, path: '/resize-image-to-100kb', label: '100 KB' },
  { kb: 200, path: '/resize-image-to-200kb', label: '200 KB' },
  { kb: 500, path: '/resize-image-to-500kb', label: '500 KB' },
  { kb: 1024, path: '/resize-image-to-1mb', label: '1 MB' },
];

export default function AppRoutes() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/all-tools" element={<AllToolsPage />} />

          {/* Core Image Tools */}
          <Route path="/photo-resizer" element={<PhotoResizerPage />} />
          <Route
            path="/image-compressor"
            element={
              <PhotoResizerPage
                slug="image-compressor"
                title="Image Compressor"
                description="Compress JPG, PNG, and WebP images to your desired KB range with quality preservation and real byte verification."
                canonicalPath="/image-compressor"
                defaultMaxKb={50}
                compressorOnly
              />
            }
          />
          {KB_PRESETS.map((p) => (
            <Route
              key={p.path}
              path={p.path}
              element={
                <PhotoResizerPage
                  slug={p.path.slice(1)}
                  title={`Resize Image to ${p.label}`}
                  description={`Resize and compress photos, signatures, or documents under ${p.label} directly in your browser with real output verification.`}
                  canonicalPath={p.path}
                  defaultMaxKb={p.kb}
                />
              }
            />
          ))}

          <Route path="/signature-resizer" element={<SignatureResizerPage />} />
          <Route path="/passport-photo-maker" element={<PassportPhotoPage />} />
          <Route path="/dpi-calculator" element={<DpiCalculatorPage />} />
          <Route path="/exif-metadata-viewer" element={<ExifViewerPage />} />
          {[
            ['image-dimension-checker', 'dimensions'], ['image-file-size-checker', 'size'],
            ['image-to-base64', 'base64'], ['black-and-white-image-converter', 'monochrome'],
            ['exif-metadata-remover', 'metadata'],
          ].map(([path, mode]) => <Route key={path} path={`/${path}`} element={<ImageInspectorPage key={mode} mode={mode} />} />)}
          {[
            ['jpg-to-pdf', 'images'], ['png-to-pdf', 'images'], ['images-to-pdf', 'images'], ['multiple-images-to-pdf', 'images'],
            ['pdf-merger', 'merge'], ['pdf-splitter', 'extract'], ['pdf-page-extractor', 'extract'],
            ['pdf-page-rotator', 'rotate'], ['pdf-page-reorder', 'reorder'], ['pdf-page-reordering', 'reorder'],
            ['pdf-page-counter', 'count'], ['pdf-compressor', 'optimize'], ['pdf-to-image', 'render'],
          ].map(([path, mode]) => <Route key={path} path={`/${path}`} element={<PdfToolPage key={mode} mode={mode} />} />)}
          <Route path="/image-cropper" element={<ImageCropperPage />} />
          <Route path="/image-rotator" element={<ImageTransformPage mode="rotate" />} />
          <Route path="/image-flipper" element={<ImageTransformPage mode="flip" />} />
          <Route path="/rotate-and-flip-image" element={<ImageTransformPage mode="both" />} />
          <Route path="/compress-image-to-kb" element={<CompressToKbPage />} />
          <Route path="/bulk-image-compressor" element={<BulkCompressorPage />} />
          <Route path="/social-media-image-resizer" element={<SocialResizerPage />} />
          <Route path="/universal-image-converter" element={<UniversalConverterPage />} />
          <Route path="/heic-converter" element={<HeicConverterPage />} />
          <Route path="/image-watermark" element={<WatermarkPage />} />
          <Route path="/photo-adjuster" element={<PhotoAdjusterPage />} />
          <Route path="/exam-photo-signature" element={<ExamPhotoSignaturePage />} />
          <Route
            path="/passport-photo-print-sheet"
            element={(
              <PassportPhotoPage
                heading={{ en: 'Passport Photo Print Sheet', hi: 'पासपोर्ट फ़ोटो प्रिंट शीट' }}
                intro={{
                  en: 'Arrange passport photos on A4 or 4×6 sheets with custom dimensions and DPI, processed on your device. Example dimensions are not official requirements.',
                  hi: 'अपने डिवाइस पर कस्टम आयामों और DPI के साथ A4 या 4×6 शीट पर पासपोर्ट फ़ोटो लगाएँ। उदाहरण के आयाम आधिकारिक आवश्यकताएँ नहीं हैं।',
                }}
              />
            )}
          />

          {/* Format Converters */}
          <Route
            path="/jpg-to-png"
            element={
              <FormatConverterPage
                slug="jpg-to-png"
                title="JPG to PNG Converter"
                description="Convert JPG/JPEG photos to lossless PNG format in your browser."
                canonicalPath="/jpg-to-png"
                targetMime="image/png"
                accept="image/jpeg,image/jpg"
              />
            }
          />
          <Route
            path="/png-to-jpg"
            element={
              <FormatConverterPage
                slug="png-to-jpg"
                title="PNG to JPG Converter"
                description="Convert PNG images to smaller JPG files with customizable background fill."
                canonicalPath="/png-to-jpg"
                targetMime="image/jpeg"
                accept="image/png"
              />
            }
          />
          <Route
            path="/webp-to-jpg"
            element={
              <FormatConverterPage
                slug="webp-to-jpg"
                title="WebP to JPG Converter"
                description="Convert WebP images into JPG. Check your application’s accepted formats before submitting."
                canonicalPath="/webp-to-jpg"
                targetMime="image/jpeg"
                accept="image/webp"
              />
            }
          />
          <Route
            path="/jpg-to-webp"
            element={
              <FormatConverterPage
                slug="jpg-to-webp"
                title="JPG to WebP Converter"
                description="Convert JPG photos to modern compact WebP format."
                canonicalPath="/jpg-to-webp"
                targetMime="image/webp"
                accept="image/jpeg,image/jpg"
              />
            }
          />
          <Route
            path="/png-to-webp"
            element={
              <FormatConverterPage
                slug="png-to-webp"
                title="PNG to WebP Converter"
                description="Convert PNG images to lightweight WebP format."
                canonicalPath="/png-to-webp"
                targetMime="image/webp"
                accept="image/png"
              />
            }
          />

          {/* Exam Tools */}
          <Route path="/exam-tools" element={<ExamToolkitPage />} />
          <Route
            path="/ssc-photo-resizer"
            element={
              <ExamToolkitPage
                slug="ssc-photo-resizer"
                title="SSC Photo & Signature Resizer"
                description="Load verified SSC CGL, CHSL, MTS & GD photo and signature dimensions and validate output in your browser."
                canonicalPath="/ssc-photo-resizer"
                defaultCategorySlug="ssc"
                defaultExamSlug="ssc-cgl"
              />
            }
          />
          <Route
            path="/rrb-photo-resizer"
            element={
              <ExamToolkitPage
                slug="rrb-photo-resizer"
                title="RRB Railway Photo Resizer"
                description="Format photos and signatures for RRB NTPC, Group D, and ALP online applications."
                canonicalPath="/rrb-photo-resizer"
                defaultCategorySlug="rrb"
                defaultExamSlug="rrb-ntpc"
              />
            }
          />
          <Route
            path="/up-police-photo-resizer"
            element={
              <ExamToolkitPage
                slug="up-police-photo-resizer"
                title="UP Police Photo & Signature Resizer"
                description="Prepare compliant UP Police and UPPRPB photographs and signatures locally."
                canonicalPath="/up-police-photo-resizer"
                defaultCategorySlug="state-exams"
                defaultExamSlug="up-police"
              />
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Admin Routes */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin" element={<AdminDashboardPage />} />
      </Routes>
    </Suspense>
  );
}
