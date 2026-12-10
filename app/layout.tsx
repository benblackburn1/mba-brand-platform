import type { Metadata, Viewport } from 'next';
import './globals.css';
import './styles/overview.css';
import './styles/make.css';
import './styles/library.css';
import { platformName, displayName, studioCredit, storageKey } from '@/lib/brand';

export const metadata: Metadata = {
  title: { default: platformName, template: `%s | ${platformName}` },
  description: `The ${displayName} brand in one place: the strategy, a social post maker and the brand library. Built by ${studioCredit}.`,
  robots: { index: false, follow: false },
  icons: { icon: '/favicon.svg' },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

// Before paint: theme and rail state from storage (light by default, or the system setting), and a js flag so reveal
// animations never hide content without JS.
const HEAD = `(function(){var h=document.documentElement;h.classList.add('js');var t=null,r=null;try{t=localStorage.getItem('${storageKey('theme')}');r=localStorage.getItem('${storageKey('rail')}')}catch(e){}if(t!=='light'&&t!=='dark'){t=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}h.setAttribute('data-theme',t);if(r!=='min'&&r!=='full')r=window.innerWidth<=1100?'min':'full';h.setAttribute('data-rail',r)})()`;

const RootLayout = ({ children }: { children: React.ReactNode }) => (
  <html lang="en" data-theme="light" data-rail="full" suppressHydrationWarning>
    <head>
      <script dangerouslySetInnerHTML={{ __html: HEAD }} />
    </head>
    {children}
  </html>
);

export default RootLayout;
