import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Award,
  CheckCircle2,
  ChevronRight,
  Cpu,
  GraduationCap,
  Lock,
  Search,
  ShieldCheck,
  Sliders,
  Sparkles,
  Upload,
} from '../../components/common/icons';
import ToolCard from '../../components/common/ToolCard';
import AdSlot from '../../components/advertisements/AdSlot';
import useDocumentHead from '../../hooks/useDocumentHead';
import { examDirectory } from '../../data/examDirectory';
import { ALL_TOOLS, POPULAR_TOOLS } from '../../utils/toolsCatalog';

const DEFAULT_EXAM_CATEGORIES = [
  { name: 'SSC', slug: 'ssc', description: 'SSC CGL, CHSL, MTS, GD Constable', path: '/ssc-photo-resizer' },
  { name: 'Railways (RRB)', slug: 'rrb', description: 'RRB NTPC, Group D, ALP', path: '/rrb-photo-resizer' },
  { name: 'UPSC & Defence', slug: 'upsc-defence', description: 'UPSC CSE, NDA, CDS', path: '/exam-tools?category=upsc-defence' },
  { name: 'Banking (IBPS / SBI)', slug: 'banking', description: 'IBPS PO/Clerk, SBI PO/Clerk', path: '/exam-tools?category=banking' },
  { name: 'State Police & PSC', slug: 'state-exams', description: 'UP Police, UPSSSC PET, UPPSC', path: '/up-police-photo-resizer' },
  { name: 'Medical & Engineering', slug: 'entrance', description: 'NEET, JEE Main, CUET, GATE, CTET', path: '/exam-tools?category=entrance' },
];

const HOME_FAQS = [
  {
    q: 'Are my photos, signatures, or PDFs uploaded to any server?',
    a: 'No. Every image resize, signature crop, format conversion, and PDF operation runs locally in your browser using Canvas API, PDF-lib, and PDF.js. Your personal files never leave your device.',
  },
  {
    q: 'Is FormFit completely free without watermarks or sign-up?',
    a: 'Yes. All core photo, signature, PDF, and exam preset tools are free forever with no registration required and no watermarks.',
  },
  {
    q: 'Can FormFit guarantee an exact file size like 20 KB for every image?',
    a: 'FormFit uses iterative compression to hit your target KB range with the highest possible quality, then validates the actual output bytes. If a chosen pixel size and format cannot fit inside a strict KB limit, FormFit warns you and recommends dimension or quality adjustments.',
  },
  {
    q: 'How are government exam requirements verified?',
    a: 'Only requirements checked against official recruitment notifications are published as verified presets. Draft or unverified entries are hidden from public presets, and official source links are always shown so you can double-check before uploading.',
  },
];

export default function HomePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState(DEFAULT_EXAM_CATEGORIES);
  const [recentExams, setRecentExams] = useState([]);

  useDocumentHead({
    title: 'FormFit – Resize Photos & Documents for Any Application',
    description:
      'Free online tools to resize, compress, crop and convert your photos, signatures and documents for government exams and online applications.',
    canonicalPath: '/',
  });

  useEffect(() => {
    let active = true;
    examDirectory
      .getExamCategories({ page_size: 12 })
      .then((res) => {
        if (active && res.data?.items?.length) {
          setCategories(
            res.data.items.slice(0, 6).map((cat) => ({
              ...cat,
              path: `/exam-tools?category=${cat.slug}`,
            }))
          );
        }
      })
      .catch(() => {
        // Fallback to static category cards when API is offline
      });

    examDirectory
      .getExams({ page_size: 4 })
      .then(async (res) => {
        const results = await Promise.allSettled((res.data?.items || []).map(async exam => {
          const response = await examDirectory.getExamNotifications(exam.slug);
          return (response.data?.data || []).filter(notification => notification.is_active && notification.verification_status === 'verified' && notification.publication_status === 'published' && notification.last_verified_at).map(notification => ({ ...exam, notification }));
        }));
        if (active) setRecentExams(results.filter(item => item.status === 'fulfilled').flatMap(item => item.value).sort((a, b) => Date.parse(b.notification.last_verified_at) - Date.parse(a.notification.last_verified_at)).slice(0, 4));
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const filteredTools = searchQuery.trim()
    ? ALL_TOOLS.filter(
        (tool) =>
          tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          tool.shortDesc.toLowerCase().includes(searchQuery.toLowerCase()) ||
          tool.keywords.some((kw) => kw.toLowerCase().includes(searchQuery.toLowerCase()))
      ).slice(0, 6)
    : [];

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-white py-14 dark:border-ff-border dark:bg-ff-card sm:py-20">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-semibold text-[#1E40AF] dark:border-ff-info-border dark:bg-ff-info-bg dark:text-ff-link">
            <ShieldCheck className="h-4 w-4 text-[#16A34A] dark:text-ff-success" />
            <span>{t('hero.badge')}</span>
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-ff-heading sm:text-5xl">
            {t('hero.heading')}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-ff-heading sm:text-lg">
            {t('hero.subheading')}
          </p>

          {/* Search Tools Input */}
          <div className="relative mx-auto mt-8 max-w-xl">
            <Search className="pointer-events-none absolute left-4 top-3.5 h-5 w-5 text-slate-400 dark:text-ff-muted" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && filteredTools.length > 0) {
                  navigate(filteredTools[0].path);
                }
              }}
              placeholder={t('hero.searchPlaceholder')}
              aria-label="Search tools"
              className="ff-input h-12 rounded-xl pl-11 pr-4 text-base shadow-sm"
            />
            {searchQuery.trim() && (
              <div className="absolute left-0 right-0 top-14 z-20 rounded-xl border border-slate-200 bg-white p-2 text-left shadow-xl dark:border-ff-border dark:bg-ff-card">
                {filteredTools.length ? (
                  filteredTools.map((tool) => (
                    <Link
                      key={tool.slug}
                      to={tool.path}
                      className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm hover:bg-blue-50 dark:hover:bg-ff-hover"
                    >
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-ff-heading">{tool.name}</p>
                        <p className="text-xs text-slate-500 dark:text-ff-muted">{tool.shortDesc}</p>
                      </div>
                      <ChevronRight className="h-4 w-4 text-slate-400 dark:text-ff-muted" />
                    </Link>
                  ))
                ) : (
                  <p className="px-3 py-2 text-sm text-slate-500 dark:text-ff-muted">{t('common.noToolsFound')}</p>
                )}
              </div>
            )}
          </div>

          {/* Primary CTAs */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link to="/photo-resizer" className="ff-btn-primary px-6 py-3 text-sm sm:text-base">
              {t('hero.ctaPhoto')}
            </Link>
            <Link to="/signature-resizer" className="ff-btn-secondary px-6 py-3 text-sm sm:text-base">
              {t('hero.ctaSignature')}
            </Link>
            <Link
              to="/all-tools"
              className="inline-flex items-center gap-1.5 rounded-lg px-4 py-3 text-sm font-semibold text-[#2563EB] hover:bg-blue-50 dark:text-ff-link dark:hover:bg-ff-hover"
            >
              <span>{t('hero.ctaAllTools')}</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Trust Messages */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-600 dark:text-ff-muted sm:text-sm">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#16A34A] dark:text-ff-success" />
              {t('hero.trustFree')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#16A34A] dark:text-ff-success" />
              {t('hero.trustNoReg')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#16A34A] dark:text-ff-success" />
              {t('hero.trustPrivacy')}
            </span>
          </div>
        </div>
      </section>

      {/* Ad below hero */}
      <div className="mx-auto mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
        <AdSlot variant="banner" label="Advertisement" />
      </div>

      {/* Popular Tools */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-ff-heading">
              {t('home.popularTitle')}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-ff-muted">
              {t('home.popularSubtitle')}
            </p>
          </div>
          <Link
            to="/all-tools"
            className="shrink-0 text-sm font-semibold text-[#2563EB] hover:underline dark:text-ff-link"
          >
            {t('home.viewAll')} →
          </Link>
        </div>
        <div className="ff-tool-grid">
          {POPULAR_TOOLS.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      </section>

      {/* Government Examination Categories */}
      <section className="border-y border-slate-200 bg-white py-12 dark:border-ff-border dark:bg-ff-card/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-ff-heading">
                {t('home.examCategoriesTitle')}
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-ff-muted">
                {t('home.examCategoriesSubtitle')}
              </p>
            </div>
            <Link to="/exam-tools" className="ff-btn-secondary text-xs sm:text-sm">
              <GraduationCap className="h-4 w-4 text-[#2563EB] dark:text-ff-link" />
              <span>Open Exam Preset Toolkit</span>
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                to={cat.path || `/exam-tools?category=${cat.slug}`}
                className="ff-card flex items-start justify-between gap-3 p-5 transition-colors hover:border-[#2563EB] dark:hover:border-ff-accent"
              >
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-ff-heading">{cat.name}</h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-ff-muted">
                    {cat.description}
                  </p>
                </div>
                <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-slate-400 dark:text-ff-muted" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <h2 className="text-center text-2xl font-bold text-slate-900 dark:text-ff-heading">
          {t('home.howItWorksTitle')}
        </h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[
            { Icon: Upload, title: t('home.step1Title'), desc: t('home.step1Desc') },
            { Icon: Sliders, title: t('home.step2Title'), desc: t('home.step2Desc') },
            { Icon: CheckCircle2, title: t('home.step3Title'), desc: t('home.step3Desc') },
          ].map(({ Icon, title, desc }) => (
            <div key={title} className="ff-card p-6">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB] dark:text-ff-link dark:bg-ff-info-bg">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-slate-900 dark:text-ff-heading">{title}</h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-ff-muted">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Ad between sections */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <AdSlot variant="banner" label="Advertisement" />
      </div>

      {/* Why Choose FormFit */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-ff-heading">
          {t('home.whyTitle')}
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { Icon: Lock, title: t('home.why1Title'), desc: t('home.why1Desc') },
            { Icon: Cpu, title: t('home.why2Title'), desc: t('home.why2Desc') },
            { Icon: Award, title: t('home.why3Title'), desc: t('home.why3Desc') },
            { Icon: Sparkles, title: t('home.why4Title'), desc: t('home.why4Desc') },
          ].map(({ Icon, title, desc }) => (
            <div key={title} className="ff-card p-5">
              <Icon className="mb-3 h-5 w-5 text-[#2563EB] dark:text-ff-link" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-ff-heading">{title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-ff-muted">
                {desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Recently Verified Exam Requirements */}
      <section className="border-y border-slate-200 bg-white py-12 dark:border-ff-border dark:bg-ff-card/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-ff-heading">
            {t('home.recentVerifiedTitle')}
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-ff-muted">
            {t('home.recentVerifiedSubtitle')}
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {!recentExams.length && <p className="text-sm text-slate-600 dark:text-ff-heading">{t('foundation:verifiedEmpty')}</p>}
            {recentExams.map((exam) => (
              <Link
                key={exam.notification.id}
                to={`/exam-tools?exam=${exam.slug}`}
                className="ff-card flex flex-col justify-between p-4 transition-colors hover:border-[#2563EB] dark:hover:border-ff-accent"
              >
                <div>
                  <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#16A34A] dark:text-ff-success dark:bg-ff-success-bg">
                    Exam Preset
                  </span>
                  <h3 className="mt-2 font-semibold text-slate-900 dark:text-ff-heading">{exam.name}</h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-ff-muted">
                    {exam.notification.recruitment_cycle} · {exam.notification.last_verified_at.slice(0, 10)}
                  </p>
                </div>
                <span className="mt-3 text-xs font-semibold text-[#2563EB] dark:text-ff-link">
                  Load Requirements →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <h2 className="text-center text-2xl font-bold text-slate-900 dark:text-ff-heading">
          {t('home.faqTitle')}
        </h2>
        <div className="mt-6 space-y-3">
          {HOME_FAQS.map((item) => (
            <details key={item.q} className="ff-card group p-5">
              <summary className="cursor-pointer list-none font-semibold text-slate-900 dark:text-ff-heading">
                {item.q}
              </summary>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-ff-muted">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
