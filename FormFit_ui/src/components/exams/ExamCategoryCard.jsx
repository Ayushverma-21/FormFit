import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import ExamThumbnail from './ExamThumbnail';

export default function ExamCategoryCard({ category, lang }) {
  return <Link to={category.path}
    className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-ff-border bg-ff-card text-ff-heading shadow-[var(--ff-shadow-card)] hover:border-ff-border-hover hover:shadow-[var(--ff-shadow-card-hover)] focus-visible:ring-2 focus-visible:ring-ff-accent motion-safe:transition motion-safe:duration-[260ms] motion-safe:hover:-translate-y-0.5">
    <ExamThumbnail category={category} lang={lang} />
    <div className="flex flex-1 flex-col p-5">
      <h3 className="text-xl font-bold tracking-tight">{category.name[lang]}</h3>
      <p className="mt-1 text-sm font-semibold">{category.exams[lang]}</p>
      <p className="mb-5 mt-2 text-sm leading-6 text-ff-muted">{category.description[lang]}</p>
      <span className="mt-auto inline-flex items-center gap-2 text-sm font-semibold text-ff-link">
        {lang === 'hi' ? 'टूल्स देखें' : 'Explore Tools'}
        <ArrowRight aria-hidden="true" size={17} className="motion-safe:transition-transform motion-safe:duration-[260ms] motion-safe:group-hover:translate-x-[3px]" />
      </span>
    </div>
  </Link>;
}
