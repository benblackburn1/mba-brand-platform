import type { Metadata } from 'next';
import Link from 'next/link';
import Icon from '@/components/Icon';
import Tag from '@/components/Tag';
import { Dl } from '@/components/library/Bits';
import { IsoCover, ReportCover } from '@/components/library/SystemsFrames';
import { systems, contrast } from '@/lib/brand';
import { inlineSvg } from '@/lib/svg';

export const metadata: Metadata = { title: 'MBA Systems' };

// MBA Systems: the division's sub-brand, implementing the five frames of the MBA Systems Figma file.
const greyLogo = inlineSvg('/assets/systems/systems-grey/systems-logo.svg', 'MBA Systems');
const blackLogo = inlineSvg('/assets/systems/black/systems-logo.svg', 'MBA Systems');
const covers = [
  { id: 'iso-electrical', title: ['Electrical Systems', 'Layout & Report'] as [string, string], box: { top: 33.6, left: 17.7, width: 64.6, height: 62.5 }, frame: '56:2285' },
  { id: 'iso-mechanical', title: ['Mechanical Systems', 'Layout & Report'] as [string, string], box: { top: 43, left: 23.06, width: 53.88, height: 43.97 }, frame: '56:2429' },
  { id: 'iso-plumbing', title: ['Plumbing Systems', 'Layout & Report'] as [string, string], box: { top: 48.21, left: 22.18, width: 55.64, height: 33.55 }, frame: '56:2339' },
];

const SystemsPage = () => (
  <div className="sys-page">
    <header className="page-head sys-head">
      <span className="sys-head-logo" dangerouslySetInnerHTML={{ __html: greyLogo }} />
      <h1 className="page-h1">{systems.name}</h1>
      <p className="page-sub">{systems.intro}</p>
    </header>

    <section className="band" aria-labelledby="sys-covers-h">
      <div className="band-head">
        <h2 id="sys-covers-h" className="band-h"><span className="num sys-num">01</span>Layout and report covers</h2>
        <Link className="btn" href="/make">Make one<Icon name="arrow" /></Link>
      </div>
      <div className="sys-covers">
        {covers.map((c) => (
          <div key={c.id} className="sys-cover-col">
            <IsoCover title={c.title} illustration={`/assets/systems/${c.id}.svg`} alt={`${c.title[0].split(' ')[0]} isometric drawing`} box={c.box} logo={greyLogo} testid={`sys-${c.id}`} />
            <div className="sys-cap">
              <span className="mono-k">Figma {c.frame}</span>
              <div className="dl-row"><Dl href={`/assets/systems/${c.id}.svg`} label="SVG" /><Dl href={`/assets/systems/${c.id}.png`} label="PNG" /></div>
            </div>
          </div>
        ))}
      </div>
      <p className="muted small-note">Project names and version numbers are placeholders.</p>
    </section>

    <section className="band" aria-labelledby="sys-rep-h">
      <div className="band-head">
        <h2 id="sys-rep-h" className="band-h"><span className="num sys-num">02</span>Report covers</h2>
        <Tag>Stock photos</Tag>
      </div>
      <div className="sys-reports">
        <div className="sys-cover-col">
          <ReportCover photo="/assets/systems/systems-pipes-bw.jpg" logo={blackLogo} testid="sys-report-white" />
          <div className="sys-cap"><span className="mono-k">Figma 51:290</span><span className="muted">White ground, full-bleed photo.</span></div>
        </div>
        <div className="sys-cover-col">
          <ReportCover slate photo="/assets/systems/systems-pipes-light.jpg" logo={blackLogo} testid="sys-report-slate" />
          <div className="sys-cap"><span className="mono-k">Figma 51:325</span><span className="muted">Slate ground, multiplied photo.</span></div>
        </div>
      </div>
      <p className="muted small-note">{systems.photos[0].note} Client and project details are placeholders.</p>
    </section>

    <section className="band" aria-labelledby="sys-id-h">
      <h2 id="sys-id-h" className="band-h"><span className="num sys-num">03</span>Logo and colour</h2>
      <div className="sys-id">
        <div className="sys-logos">
          {[['systems-grey', 'var(--color-white)'], ['black', 'var(--color-systems-light)'], ['white', 'var(--color-systems-grey)']].map(([cw, bg]) => (
            <figure key={cw} className="sys-logo-tile" style={{ background: bg }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/assets/systems/${cw}/systems-logo.svg`} alt={`MBA Systems logo, ${cw.replace('systems-', 'Systems ')}`} />
              <div className="dl-row"><Dl href={`/assets/systems/${cw}/systems-logo.svg`} label="SVG" /><Dl href={`/assets/systems/${cw}/systems-logo.png`} label="PNG" /></div>
            </figure>
          ))}
        </div>
        <div className="sys-swatches">
          {systems.palette.map((c) => (
            <div key={c.id} className="sys-swatch">
              <span className="sys-chip" style={{ background: c.hex }} />
              <div>
                <strong>{c.name}</strong> <span className="mono">{c.hex}</span>
                <p className="muted">{c.use}</p>
              </div>
            </div>
          ))}
          <p className="muted small-note">Systems Grey on White: {contrast('#73726F', '#FFFFFF').toFixed(2)}:1, fine for headlines and body. On Systems Light: {contrast('#73726F', '#E0DFDC').toFixed(2)}:1, headlines and line work only.</p>
        </div>
      </div>
    </section>

    <section className="band" aria-labelledby="sys-rules-h">
      <h2 id="sys-rules-h" className="band-h"><span className="num sys-num">04</span>Rules</h2>
      <ul className="rule-list">{systems.rules.map((r) => <li key={r}>{r}</li>)}</ul>
    </section>
  </div>
);

export default SystemsPage;
