import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from '../../components/common/icons';
import Breadcrumbs from '../../components/common/Breadcrumbs';
import ToolCard from '../../components/common/ToolCard';
import useDocumentHead from '../../hooks/useDocumentHead';
import { ALL_TOOLS, TOOL_CATEGORIES } from '../../utils/toolsCatalog';

export default function AllToolsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get('category') || 'all';
  const [category, setCategory] = useState(initialCat);
  const [query, setQuery] = useState('');

  useDocumentHead({
    title: 'All Free Photo, Signature, PDF & Exam Tools – FormFit',
    description:
      'Browse all free FormFit browser tools: Photo resizers (10 KB to 1 MB), Signature resizer, Passport photo maker, Background remover, PDF utilities, and Government exam presets.',
    canonicalPath: '/all-tools',
  });

  useEffect(() => {
    setCategory(searchParams.get('category') || 'all');
  }, [searchParams]);

  const filteredTools = useMemo(() => {
    return ALL_TOOLS.filter((tool) => {
      const catMatch = category === 'all' || tool.category === category;
      const q = query.trim().toLowerCase();
      const qMatch =
        !q ||
        tool.name.toLowerCase().includes(q) ||
        tool.shortDesc.toLowerCase().includes(q) ||
        tool.keywords.some((kw) => kw.toLowerCase().includes(q));
      return catMatch && qMatch;
    });
  }, [category, query]);

  const selectCategory = (next) => {
    setCategory(next);
    if (next === 'all') {
      setSearchParams({});
    } else {
      setSearchParams({ category: next });
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: 'All Tools' }]} />

      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-ff-heading">All FormFit Tools</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-ff-muted">
            Free, privacy-first image, signature, PDF, and government exam utilities.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400 dark:text-ff-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter tools..."
            className="ff-input pl-9"
          />
        </div>
      </div>

      {/* Category tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {[
          { key: 'all', label: 'All Tools' },
          { key: TOOL_CATEGORIES.IMAGE, label: 'Image Tools' },
          { key: TOOL_CATEGORIES.PDF, label: 'PDF Tools' },
          { key: TOOL_CATEGORIES.EXAM, label: 'Exam Presets' },
        ].map((tab) => (
          <button
            key={tab.key}
            aria-pressed={category === tab.key}
            type="button"
            onClick={() => selectCategory(tab.key)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              category === tab.key
                ? 'border border-ff-button bg-ff-button text-white'
                : 'border border-ff-outline-border bg-white text-slate-700 hover:bg-slate-50 dark:bg-ff-card dark:text-ff-heading dark:hover:bg-ff-hover'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-8 ff-tool-grid">
        {filteredTools.map((tool) => (
          <ToolCard key={tool.slug} tool={tool} />
        ))}
      </div>
      {filteredTools.length === 0 && (
        <div className="ff-card mt-8 p-10 text-center text-sm text-slate-500 dark:text-ff-muted">
          No matching tools found for your filter.
        </div>
      )}
    </div>
  );
}
