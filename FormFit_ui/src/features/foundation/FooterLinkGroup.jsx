import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Mail } from 'lucide-react';

export default function FooterLinkGroup({ id, title, links, children }) {
  const [expanded, setExpanded] = useState(false);
  const panel = 'footer-' + id;

  return (
    <nav className="ff-footer-group" aria-label={title}>
      <h2 className="text-sm font-bold">
        <span className="hidden md:block">{title}</span>
        <button type="button" aria-expanded={expanded} aria-controls={panel}
          onClick={() => setExpanded(value => !value)}
          className="flex min-h-12 w-full items-center justify-between gap-3 text-left md:hidden">
          {title}
          <ChevronDown aria-hidden="true" className="shrink-0 transition-transform duration-[240ms]" size={17} />
        </button>
      </h2>
      <div className="ff-footer-panel" id={panel} data-expanded={expanded}>
        <div className="min-h-0 overflow-hidden">
          <ul className="pb-2 text-sm md:pb-0 md:pt-2">
            {links.map(([path, label]) => (
              <li key={path}>
                <Link to={path}>
                  {label}
                  {path === '/contact' && <Mail size={14} aria-hidden="true" />}
                </Link>
              </li>
            ))}
            {children && <li>{children}</li>}
          </ul>
        </div>
      </div>
    </nav>
  );
}
