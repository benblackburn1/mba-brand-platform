import Rail from '@/components/Rail';
import TopBar from '@/components/TopBar';
import RevealObserver from '@/components/RevealObserver';
import { logoSvg } from '@/lib/svg';
import { meta, displayName, platformName, studioCredit } from '@/lib/brand';
import { rail, crumbs } from '@/lib/instance';

const SiteLayout = ({ children }: { children: React.ReactNode }) => (
  <body className="app">
    <a className="skip" href="#main">Skip to content</a>
    <Rail groups={rail} markHtml={logoSvg('logomark', `${displayName} logomark`)} name={displayName} platformName={platformName} studio={studioCredit} updated={meta.updated} version={meta.version} />
    <div className="rail-scrim" aria-hidden="true" />
    <div className="frame">
      <TopBar crumbs={crumbs} home={displayName} />
      <main id="main">
        <div className="page">{children}</div>
      </main>
    </div>
    <RevealObserver />
  </body>
);

export default SiteLayout;
