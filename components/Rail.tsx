'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Icon from '@/components/Icon';

interface RailItem { href: string; label: string; icon: string; match?: string }
interface RailGroup { id: string; label: string; items: RailItem[] }
interface RailProps {
  groups: RailGroup[];
  markHtml: string;
  name: string;
  platformName: string;
  studio: string;
  updated: string;
  version: string;
}

// Three items (Overview, Make, Library). This component knows nothing about any brand; names arrive as props.
const Rail = ({ groups, markHtml, name, platformName, studio, updated, version }: RailProps) => {
  const path = usePathname() || '/';
  const isActive = (i: RailItem) => {
    const m = i.match ?? i.href;
    return m === '/' ? path === '/' : path === m || path.startsWith(`${m}/`);
  };
  return (
    <aside className="rail" id="rail" aria-label="Site navigation">
      <div className="rail-head">
        <Link className="brand" href="/" aria-label={`${platformName} home`}>
          <span className="brand-mark" dangerouslySetInnerHTML={{ __html: markHtml }} />
          <span className="brand-name">{name}</span>
        </Link>
      </div>
      <nav className="rail-nav" aria-label="Sections">
        {groups.map((g) => (
          <div key={g.id} data-rail-group={g.id}>
            {g.items.map((i) => (
              <Link
                key={i.href}
                href={i.href}
                className={`rail-link${isActive(i) ? ' is-active' : ''}`}
                aria-current={isActive(i) ? 'page' : undefined}
                title={i.label}
                data-rail-item="item"
              >
                <Icon name={i.icon} />
                <span className="rail-text">{i.label}</span>
              </Link>
            ))}
          </div>
        ))}
      </nav>
      <div className="rail-foot">
        <span className="k">Brand platform</span>
        <span data-testid="studio-credit">Built by {studio}</span>
        <span>v{version}, updated {updated}</span>
      </div>
    </aside>
  );
};

export default Rail;
