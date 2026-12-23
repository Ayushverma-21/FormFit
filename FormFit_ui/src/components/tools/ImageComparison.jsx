import { useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function ImageComparison({ before, after }) {
  const [position, setPosition] = useState(50);
  const { i18n } = useTranslation();
  const hi = i18n.resolvedLanguage === 'hi';
  const original = hi ? 'मूल' : 'Original';
  const output = hi ? 'कंप्रेस की गई' : 'Compressed result';
  return <figure className="w-full">
    <div className="relative mx-auto w-fit overflow-hidden rounded-lg">
      <img src={after} alt={output} className="max-h-52" />
      <img src={before} alt={original} className="absolute inset-0 h-full w-full"
        style={{clipPath:'inset(0 ' + (100-position) + '% 0 0)'}} />
      <span className="absolute inset-y-0 border-l-2 border-white shadow" style={{left:position+'%'}} />
    </div>
    <figcaption className="mt-1 flex justify-between text-xs"><span>{original}</span><span>{output}</span></figcaption>
    <input type="range" min="0" max="100" value={position} className="w-full accent-indigo-600 dark:accent-ff-accent"
      aria-label={hi ? 'मूल और परिणाम की तुलना करें' : 'Compare original and compressed image'}
      aria-valuetext={position + '% ' + original} onChange={e => setPosition(Number(e.target.value))} />
  </figure>;
}
