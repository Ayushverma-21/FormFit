import { examCategories } from '../../data/examCategories';

export default function ExamCategoryFilter({ lang, selected, onSelect }) {
  const filters = [{ slug: '', filter: { en: 'All', hi: 'सभी' } }, ...examCategories];
  return <div role="group" aria-label={lang === 'hi' ? 'परीक्षा चुनें' : 'Filter by exam'} className="flex flex-wrap gap-2.5">
    {filters.map(({ slug, filter }) => (
      <button key={slug} type="button" aria-pressed={selected === slug} onClick={() => onSelect(slug)}
        className={`min-h-10 rounded-full border px-4 py-1.5 text-sm font-medium motion-safe:transition-colors ${selected === slug
          ? 'border-ff-accent bg-ff-accent-bg text-ff-link dark:text-ff-accent'
          : 'border-ff-border bg-ff-card text-ff-heading hover:border-ff-accent'}`}>
        {filter[lang]}
      </button>
    ))}
  </div>;
}
