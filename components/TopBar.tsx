'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useSyncExternalStore } from 'react';
import { crumbFor } from '@/lib/rail.mjs';
import Icon from '@/components/Icon';
import { storageKey } from '@/lib/brand';

// Top bar: rail toggle (collapse on desktop, drawer on phones), breadcrumb, files, theme.
interface TopBarProps { crumbs: { prefix: string; crumb: string[] }[]; home: string }

// The theme lives on <html data-theme>; watch it so the button follows changes made anywhere.
const subscribeTheme = (cb: () => void) => {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => mo.disconnect();
};

const TopBar = ({ crumbs, home }: TopBarProps) => {
  const path = usePathname() || '/';
  const trail: string[] = crumbFor(crumbs, path);
  const dark = useSyncExternalStore(subscribeTheme, () => document.documentElement.getAttribute('data-theme') === 'dark', () => false);

  // Close the drawer whenever the route changes.
  useEffect(() => {
    document.body.classList.remove('rail-open');
    document.documentElement.classList.remove('rail-lock');
  }, [path]);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 900px)');
    const close = () => {
      document.body.classList.remove('rail-open');
      document.documentElement.classList.remove('rail-lock');
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    const scrim = document.querySelector('.rail-scrim');
    scrim?.addEventListener('click', close);
    document.addEventListener('keydown', onKey);
    const onChange = () => { if (!mq.matches) close(); };
    mq.addEventListener('change', onChange);
    return () => {
      scrim?.removeEventListener('click', close);
      document.removeEventListener('keydown', onKey);
      mq.removeEventListener('change', onChange);
    };
  }, []);

  const toggleRail = () => {
    const h = document.documentElement;
    if (window.matchMedia('(max-width: 900px)').matches) {
      const open = !document.body.classList.contains('rail-open');
      document.body.classList.toggle('rail-open', open);
      h.classList.toggle('rail-lock', open);
      if (open) (document.querySelector('.rail-link') as HTMLElement | null)?.focus({ preventScroll: true });
      return;
    }
    const next = h.getAttribute('data-rail') === 'min' ? 'full' : 'min';
    h.setAttribute('data-rail', next);
    try { localStorage.setItem(storageKey('rail'), next); } catch { /* storage off */ }
  };

  const toggleTheme = () => {
    const next = dark ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem(storageKey('theme'), next); } catch { /* storage off */ }
  };

  return (
    <header className="topbar">
      <button className="top-btn rail-toggle" type="button" aria-controls="rail" aria-label="Toggle the sidebar" onClick={toggleRail}>
        <Icon name="menu" />
      </button>
      <nav className="crumb" aria-label="Breadcrumb">
        <Link href="/">{home}</Link>
        <span aria-hidden="true">/</span>
        {path === '/' ? <span>Overview</span> : trail.length ? (
          trail.map((t, i, a) => (
            i < a.length - 1
              ? <span key={t} className="crumb-group-wrap"><span className="crumb-group">{t}</span><span aria-hidden="true"> / </span></span>
              : <span key={t}>{t}</span>
          ))
        ) : <span>{path.split('/').pop()}</span>}
      </nav>
      <div className="top-actions">
        <Link className="top-btn" href="/library/files" aria-label="Brand files">
          <Icon name="download" />
          <span className="top-text">Files</span>
        </Link>
        <button className="top-btn" type="button" onClick={toggleTheme} aria-pressed={dark} aria-label={dark ? 'Switch to the light theme' : 'Switch to the dark theme'}>
          <Icon name={dark ? 'sun' : 'moon'} />
          <span className="top-text">{dark ? 'Light' : 'Dark'}</span>
        </button>
      </div>
    </header>
  );
};

export default TopBar;
