import { useState } from 'react';
import { GraduationCap } from 'lucide-react';

export default function ExamThumbnail({ category, lang, eager = false }) {
  const [failed, setFailed] = useState('');
  return <div className="aspect-video overflow-hidden bg-ff-hover">
    {failed === category.image
      ? <div role="img" aria-label={category.name[lang]} className="grid h-full place-items-center text-ff-accent"><GraduationCap size={64} /></div>
      : <img src={category.image} alt={category.alt[lang]} width="640" height="360"
          loading={eager ? 'eager' : 'lazy'} onError={() => setFailed(category.image)}
          className="h-full w-full object-contain motion-safe:transition-transform motion-safe:duration-[260ms] motion-safe:group-hover:scale-[1.03]" />}
  </div>;
}
