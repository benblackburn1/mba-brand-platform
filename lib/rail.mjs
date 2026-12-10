// The rail, as data. Pure and brand-agnostic: three items (Overview, Make, Library) and their breadcrumbs.

/** @typedef {{ href: string, label: string, icon: string, match?: string }} RailItem */
/** @typedef {{ id: string, label: string, items: RailItem[] }} RailGroup */

/** @returns {RailGroup[]} */
export const buildRail = () => [
  {
    id: 'main',
    label: '',
    items: [
      { href: '/', label: 'Overview', icon: 'grid' },
      { href: '/make', label: 'Make', icon: 'spark' },
      { href: '/library', label: 'Library', icon: 'book' },
    ],
  },
];

/** Breadcrumbs: path prefix -> trail. Longest match wins. */
export const buildCrumbs = (divisionName = 'Division') => {
  const out = [
    { prefix: '/make', crumb: ['Make'] },
    { prefix: '/library', crumb: ['Library'] },
    { prefix: '/library/guidelines', crumb: ['Library', 'Guidelines'] },
    { prefix: '/library/files', crumb: ['Library', 'Files'] },
    { prefix: '/library/agents', crumb: ['Library', 'For agents'] },
    { prefix: '/library/systems', crumb: ['Library', divisionName] },
  ];
  return out.sort((a, b) => b.prefix.length - a.prefix.length);
};

export const crumbFor = (crumbs, path) => {
  if (path === '/') return ['Overview'];
  for (const c of crumbs) if (c.prefix !== '/' && (path === c.prefix || path.startsWith(`${c.prefix}/`))) return c.crumb;
  return [];
};
