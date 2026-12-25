import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { examCategories } from '../../data/examCategories';
import ExamCategoryFilter from './ExamCategoryFilter';
import ExamCategoryCard from './ExamCategoryCard';

export function ExamDisclaimer({ lang }) {
  return <p className="mt-5 text-sm leading-6 text-ff-muted">
    {lang === 'hi'
      ? 'FormFit एक स्वतंत्र उपयोगी टूल्स की वेबसाइट है और किसी सरकारी विभाग या परीक्षा प्राधिकरण से संबद्ध नहीं है। आवेदन की आवश्यकताओं की पुष्टि हमेशा आधिकारिक परीक्षा अधिसूचना से करें।'
      : 'FormFit is an independent utility website and is not affiliated with any government department or examination authority. Always verify application requirements using the official examination notification.'}
  </p>;
}

export default function ExamCategorySection() {
  const { i18n } = useTranslation('foundation');
  const [selected, setSelected] = useState('');
  const hi = i18n.resolvedLanguage === 'hi';
  const lang = hi ? 'hi' : 'en';
  const shown = examCategories.filter(item => !selected || selected === item.slug);
  return <section aria-labelledby="explore-exams">
    <ExamCategoryFilter lang={lang} selected={selected} onSelect={setSelected} />
    <h2 id="explore-exams" className="mt-7 text-2xl font-bold tracking-tight sm:text-3xl">
      {hi ? 'परीक्षा के अनुसार टूल्स देखें' : 'Explore Tools by Exam'}
    </h2>
    <p className="mt-2 text-ff-muted">{hi ? 'प्रतियोगी परीक्षाओं के लिए अपनी फ़ोटो, हस्ताक्षर और दस्तावेज़ तैयार करें।' : 'Prepare your photos, signatures and documents for competitive examinations.'}</p>
    <div aria-live="polite" className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
      {shown.map(category => <ExamCategoryCard key={category.slug} category={category} lang={lang} />)}
    </div>
    <ExamDisclaimer lang={lang} />
  </section>;
}
