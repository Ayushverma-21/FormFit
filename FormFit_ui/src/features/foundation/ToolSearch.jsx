import {availability} from '../../studio/scanner/device'
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { availableTools, searchTools, toolName } from './catalog';

export default function ToolSearch() {
  const { t } = useTranslation('foundation');
  const input = useRef(null);
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const results = (query.trim() ? searchTools(query,t) : availableTools.filter(tool => tool.popular)).slice(0,8);
  useEffect(() => { input.current.focus(); }, []);
  function keys(e) {
    if (e.nativeEvent.isComposing || !results.length) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      document.getElementById('match-' + index)?.click();
    }
    if (['ArrowUp','ArrowDown'].includes(e.key)) {
      e.preventDefault();
      const next = (index + (e.key === 'ArrowUp' ? -1 : 1) + results.length) % results.length;
      setIndex(next);
      document.getElementById('match-' + next)?.scrollIntoView?.({block:'nearest'});
    }
  }
  return <div className="ff-popover ff-finder" role="search" id="tool-finder">
    <input ref={input} id="navigation-search" className="ff-input mb-2" role="combobox" aria-expanded="true" aria-autocomplete="list"
      aria-controls="matches" aria-activedescendant={results.length ? 'match-' + index : undefined}
      aria-label={t('navSearch')} placeholder={t('searchPlaceholder')} autoComplete="off"
      value={query} onKeyDown={keys} onChange={e => { setQuery(e.target.value); setIndex(0); }} />
    <div role="listbox" id="matches" aria-label={t('search')}>
      {results.map((tool,i) => <Link role="option" aria-selected={index === i} id={'match-' + i} key={tool.id}
        className="ff-nav-link justify-between" to={tool.route} tabIndex={-1} onMouseMove={() => setIndex(i)}>
        {toolName(tool,t)} <span className="text-xs opacity-75">{availability(tool,t)||t(tool.category)}</span>
      </Link>)}
    </div>
    {!results.length && <p className="p-3 text-sm" role="status">{t('empty')}</p>}
  </div>;
}
