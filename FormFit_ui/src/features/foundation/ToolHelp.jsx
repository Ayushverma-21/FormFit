import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { availableTools, toolName } from './catalog';

export default function ToolHelp({ slug }) {
  const { t, i18n } = useTranslation('foundation');
  const hi = i18n.resolvedLanguage === 'hi';
  const tool = availableTools.find(item => item.slug === slug);
  const photo = tool.category === 'exam';
  const related = availableTools.filter(item => item.category === tool.category && item !== tool)
    .sort((a,b) => Number(b.subcategory === tool.subcategory) - Number(a.subcategory === tool.subcategory)).slice(0,3);
  return <section className="mt-8 space-y-3 text-sm leading-6">
    <h2 className="text-lg font-bold">{hi ? 'कैसे उपयोग करें' : 'How to use'}</h2>
    <p>{photo ? (hi ? 'माप चुनें, फ़ोटो क्रॉप करें और शीट बनाएँ। PDF को 100% पर प्रिंट करें।' : 'Set the dimensions, crop the photo and generate the sheet. Print the PDF at 100% scale.')
      : (hi ? 'फ़ाइल चुनें, सेटिंग जाँचें और प्रोसेस करें। डाउनलोड के बाद पेज और टेक्स्ट की जाँच करें।' : 'Choose your file, review the settings and run the tool. Open the download to check page order and text quality.')}</p>
    <h2 className="font-bold">{hi ? 'आम सवाल' : 'Frequently asked questions'}</h2>
    <details><summary className="cursor-pointer">{hi ? 'कौन सी फ़ाइलें चुन सकते हैं?' : 'Which input formats can I use?'}</summary>{tool.formats.join(', ')}</details>
    <h2 className="font-bold">{hi ? 'संबंधित टूल' : 'Related tools'}</h2>
    <div className="flex flex-wrap gap-4">{related.map(item => <Link key={item.id} className="underline" to={item.route}>{toolName(item,t)}</Link>)}</div>
  </section>;
}

