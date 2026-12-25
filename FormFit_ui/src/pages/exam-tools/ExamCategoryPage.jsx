import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ExternalLink } from 'lucide-react';
import Breadcrumbs from '../../components/common/Breadcrumbs';
import ExamThumbnail from '../../components/exams/ExamThumbnail';
import { ExamDisclaimer } from '../../components/exams/ExamCategorySection';
import ToolCard from '../../features/foundation/ToolCard';
import { availableTools } from '../../features/foundation/catalog';
import { examCategories } from '../../data/examCategories';
import notices from '../../data/examPresets.json';
import useDocumentHead from '../../hooks/useDocumentHead';
import { pageMetadata } from '../../utils/seoPages';

const tools = [
  'photo-resizer', 'signature-resizer', 'compress-image-to-kb',
  'universal-image-converter', 'jpg-to-pdf', 'pdf-compressor',
].map(slug => availableTools.find(tool => tool.slug === slug));

function Notice({ notice, hi }) {
  return <article className="mt-4 rounded-xl border border-ff-border bg-ff-card p-4 text-sm leading-6">
    <h3 className="font-bold">{notice.exam} ({notice.year}) · {hi ? 'केवल इस भर्ती चक्र के लिए' : 'For this cycle only'}</h3>
    {[[hi ? 'फ़ोटो' : 'Photo', notice.photo], [hi ? 'हस्ताक्षर' : 'Signature', notice.signature]].map(([label, spec]) =>
      <p key={label}><strong>{label}</strong> · {spec.preferredPixels.join(' × ')} px ({hi ? 'अनुशंसित' : 'preferred'}) · {spec.sizeKB.join('–')} KB · {notice.formats.join(' / ')}</p>
    )}
    {notice.livePhotoAlsoRequired && <p>{hi ? 'आवेदन पोर्टल पर लाइव फ़ोटो लेना भी आवश्यक था।' : 'Applicants also had to capture a live photo on the application portal.'}</p>}
    <a className="text-ff-link underline" href={notice.source}>{hi ? 'आधिकारिक अधिसूचना' : 'Official notification'} (PDF)</a>
    {' · '}{hi ? 'अंतिम जाँच' : 'Last verified'} <time dateTime={notice.verifiedOn}>{notice.verifiedOn}</time>
  </article>;
}

export default function ExamCategoryPage({ category }) {
  const { t, i18n } = useTranslation('foundation');
  const hi = i18n.resolvedLanguage === 'hi';
  const lang = hi ? 'hi' : 'en';
  const name = category.name[lang];
  useDocumentHead({ ...pageMetadata(category.path, lang), canonicalPath: category.path });
  const faqs = [
    [hi ? `${name} के लिए सही फ़ाइल आकार कहाँ मिलेगा?` : `Where can I check the file limits for ${name}?`,
      hi ? 'नीचे दी गई आधिकारिक वेबसाइट पर अपनी परीक्षा और वर्ष की अधिसूचना खोलें। फ़ोटो और हस्ताक्षर के निर्देश अलग-अलग जाँचें।' : 'Open the official website below and find the notice for your exam and year. Check the photo and signature instructions separately.'],
    [hi ? 'क्या मैं लाइव फ़ोटो की जगह फ़ाइल अपलोड कर सकता हूँ?' : 'Can I upload a resized file instead of a live photo?',
      hi ? 'अगर पोर्टल लाइव फ़ोटो माँगता है तो वहीं कैमरे से फ़ोटो लें।' : 'If the portal requires live capture, use its camera feature. A resized file cannot replace that step.'],
  ];
  return <div className="mx-auto max-w-7xl px-4 py-8 text-ff-heading sm:px-6">
    <Breadcrumbs items={[{ label: t('exam'), to: '/exam-tools' }, { label: name }]} />
    <header className="grid items-center overflow-hidden rounded-2xl border border-ff-border bg-ff-card md:grid-cols-[36%_1fr]">
      <ExamThumbnail category={category} lang={lang} eager />
      <div className="p-5 sm:p-7">
        <h1 className="text-3xl font-bold tracking-tight">{name}</h1>
        <p className="mt-2 font-semibold">{category.exams[lang]}</p>
        <p className="mt-2 text-ff-muted">{category.description[lang]}</p>
      </div>
    </header>
    <section className="mt-7">
      <h2 className="text-xl font-bold">{hi ? 'आवेदन की आवश्यकताएँ' : 'Application requirements'}</h2>
      <p className="mt-2">{hi ? 'वर्तमान आवेदन के नियम सत्यापित नहीं हैं। आधिकारिक अधिसूचना देखकर माप और फ़ाइल सीमा स्वयं भरें।' : 'Current application requirements are unverified. Enter the dimensions and file limits from your official notice.'}</p>
      {notices.filter(item => item.category === category.slug).map(item => <Notice key={item.source} notice={item} hi={hi} />)}
    </section>
    <section className="mt-7">
      <h2 className="mb-4 text-xl font-bold">{hi ? 'फ़ोटो, हस्ताक्षर और दस्तावेज़ टूल्स' : 'Photo, signature and document tools'}</h2>
      <div className="ff-tool-grid">{tools.map(tool => <ToolCard key={tool.slug} tool={tool} />)}</div>
    </section>
    <section className="mt-8">
      <h2 className="mb-3 text-xl font-bold">{hi ? 'अक्सर पूछे जाने वाले प्रश्न' : 'Frequently asked questions'}</h2>
      {faqs.map(([q,a]) => <details className="border-b border-ff-divider py-3" key={q}>
        <summary className="cursor-pointer font-medium">{q}</summary>
        <p className="mt-2 max-w-3xl">{a}</p>
      </details>)}
    </section>
    <section className="mt-7">
      <h2 className="text-xl font-bold">{hi ? 'परीक्षा की आधिकारिक वेबसाइटें' : 'Official examination websites'}</h2>
      <div className="mt-3 flex flex-wrap gap-4">
        {Object.entries(category.sites).map(([site,url]) => <a key={url} href={url} className="inline-flex items-center gap-1 text-ff-link underline">
          {hi && site === 'RRB Chandigarh' ? 'आरआरबी चंडीगढ़' : site}<ExternalLink size={15} aria-hidden="true" />
        </a>)}
      </div>
    </section>
    <section className="mt-7">
      <h2 className="text-xl font-bold">{hi ? 'संबंधित परीक्षा टूल्स' : 'Related exam tools'}</h2>
      <div className="mt-3 flex flex-wrap gap-4 text-ff-link">
        <Link className="underline" to="/exam-photo-signature">{t('exam-photo-signature.0')}</Link>
        {examCategories.filter(item => item !== category).map(item => <Link className="underline" key={item.path} to={item.path}>{item.name[lang]}</Link>)}
      </div>
    </section>
    <ExamDisclaimer lang={lang} />
  </div>;
}
