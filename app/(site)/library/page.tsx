import type { Metadata } from 'next';
import Link from 'next/link';
import Icon from '@/components/Icon';
import { Dl, RulesLink } from '@/components/library/Bits';
import { brand, palette, photos, inst, systems, formatBytes, logoSrc, graphicSrc, photoSrc } from '@/lib/brand';
import { logoSvg, systemsLogoSvg } from '@/lib/svg';

export const metadata: Metadata = { title: 'Library' };

// Library index: each entry shows the asset and its downloads first; the rules are one click away.
const fam = brand.type.families;

const LibraryPage = () => (
  <>
    <header className="page-head">
      <h1 className="page-h1">Library</h1>
      <p className="page-sub">The logo, colour, type, photos and words, ready to download.</p>
    </header>

    <section className="lib-index" aria-label="Brand assets" data-testid="library-index">
      <article className="lib-entry" id="logo">
        <div className="lib-visual lib-logo-v" style={{ background: 'var(--color-white)', color: 'var(--color-red)' }} dangerouslySetInnerHTML={{ __html: logoSvg('primary', 'MBA Engineers primary logo') }} />
        <div className="lib-meta">
          <h2 className="lib-name">Logo</h2>
          <p className="lib-note">Primary logo, logomark, logotype, MBA logo and three submarks.</p>
          <div className="dl-row">
            <Dl href={logoSrc('primary', 'red')} label="SVG" testid="dl-logo-svg" />
            <Dl href={logoSrc('primary', 'red', 'png')} label="PNG" />
            <Dl href={logoSrc('logomark', 'red')} label="Logomark" />
            <Dl href={logoSrc('primary', 'white', 'png')} label="White PNG" />
          </div>
          <RulesLink anchor="logo" />
        </div>
      </article>

      <article className="lib-entry" id="color">
        <div className="lib-visual lib-swatches">
          {palette.map((c) => <span key={c.id} title={`${c.name} ${c.hex}`} style={{ background: `var(--color-${c.id})`, flexGrow: c.id === 'red' ? 3 : 1 }}><i>{c.name}</i></span>)}
        </div>
        <div className="lib-meta">
          <h2 className="lib-name">Colour</h2>
          <p className="lib-note">Red and Maroon, with Slate, Steel Blue, Black and White.</p>
          <div className="dl-row">
            <Dl href={`/assets/colors/${inst.brandId}-palette.ase`} label="ASE" />
            <Dl href={`/assets/colors/${inst.brandId}-palette.css`} label="CSS" />
            <Dl href="/tokens.json" label="Tokens" />
          </div>
          <RulesLink anchor="color" />
        </div>
      </article>

      <article className="lib-entry" id="type">
        <div className="lib-visual lib-type">
          <span className="lib-aa">Aa</span>
          <span className="mono-k">{fam[0].name}, shown in {fam[0].web}</span>
        </div>
        <div className="lib-meta">
          <h2 className="lib-name">Type</h2>
          <p className="lib-note">{fam[0].name} for everything, {fam[1].name} for details. Fonts are licensed separately.</p>
          <div className="dl-row">
            <a className="dl" href="https://fonts.google.com/specimen/Figtree" target="_blank" rel="noreferrer"><Icon name="ext" />Figtree</a>
            <a className="dl" href="https://fonts.google.com/specimen/DM+Mono" target="_blank" rel="noreferrer"><Icon name="ext" />DM Mono</a>
          </div>
          <RulesLink anchor="type" />
        </div>
      </article>

      <article className="lib-entry" id="imagery">
        <div className="lib-visual lib-photo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photoSrc('site-scaffold', true)} alt="MBA engineers reviewing plans on site" loading="lazy" />
        </div>
        <div className="lib-meta">
          <h2 className="lib-name">Imagery</h2>
          <p className="lib-note">{photos.length} MBA photos: portraits, the office and the site.</p>
          <div className="dl-row">
            <Dl href={photoSrc('site-scaffold')} label="Photo 1" />
            <Dl href={photoSrc('office-review')} label="Photo 2" />
            <Link className="dl" href="/library/files#photos"><Icon name="image" />All photos</Link>
          </div>
          <RulesLink anchor="imagery" />
        </div>
      </article>

      <article className="lib-entry" id="graphics">
        <div className="lib-visual lib-graphic" style={{ background: 'var(--color-steel-blue)' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={graphicSrc('outlined-mark', 'white')} alt="Outlined logomark" />
        </div>
        <div className="lib-meta">
          <h2 className="lib-name">Graphic elements</h2>
          <p className="lib-note">Three geometric shapes and the outlined logomark.</p>
          <div className="dl-row">
            <Dl href={graphicSrc('geometric-1', 'red')} label="Shape 1" />
            <Dl href={graphicSrc('outlined-mark', 'white')} label="Outline" />
          </div>
          <RulesLink anchor="graphics" />
        </div>
      </article>

      <article className="lib-entry" id="voice">
        <div className="lib-visual lib-voice" style={{ background: 'var(--color-red)', color: 'var(--color-white)' }}>
          <span>{brand.messaging.core.name}.</span>
        </div>
        <div className="lib-meta">
          <h2 className="lib-name">Voice and writing</h2>
          <p className="lib-note">One core message, three supporting themes, approved headlines.</p>
          <div className="dl-row"><Dl href={inst.standards} label="Standards" /></div>
          <RulesLink anchor="voice" />
        </div>
      </article>

      <article className="lib-entry" id="files">
        <div className="lib-visual lib-pack" style={{ background: 'var(--color-maroon)', color: 'var(--color-white)' }}>
          <span className="lib-aa">.zip</span>
          <span className="mono-k" style={{ color: 'inherit' }}>{formatBytes(inst.pack.bytes)}</span>
        </div>
        <div className="lib-meta">
          <h2 className="lib-name">Files</h2>
          <p className="lib-note">Every logo, graphic, palette and token, in one download.</p>
          <div className="dl-row"><Dl href={inst.pack.path} label="Brand pack" testid="dl-pack" /></div>
          <Link className="rules-link" href="/library/files">Every file<Icon name="arrow" /></Link>
        </div>
      </article>

      <article className="lib-entry" id="systems">
        <div className="lib-visual lib-sys" style={{ background: 'var(--color-systems-light)', color: 'var(--color-systems-grey)' }}>
          <span className="lib-sys-logo" dangerouslySetInnerHTML={{ __html: systemsLogoSvg() }} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/systems/iso-plumbing.svg" alt="" aria-hidden="true" />
        </div>
        <div className="lib-meta">
          <h2 className="lib-name">{systems.name}</h2>
          <p className="lib-note">The division sub-brand: greys, black and isometric drawings.</p>
          <div className="dl-row">
            <Dl href="/assets/systems/systems-grey/systems-logo.svg" label="Logo SVG" />
            <Dl href="/assets/systems/iso-electrical.svg" label="Drawings" />
          </div>
          <Link className="rules-link" href="/library/systems">{systems.name} standards<Icon name="arrow" /></Link>
        </div>
      </article>
    </section>

    <section className="band" aria-labelledby="more-h">
      <h2 id="more-h" className="band-h">Full text</h2>
      <ul className="lib-links">
        <li><Link href="/library/guidelines"><Icon name="book" />Guidelines</Link><span className="muted">Every rule, by chapter</span></li>
        <li><Link href="/library/systems"><Icon name="layers" />{systems.name}</Link><span className="muted">Division standards</span></li>
        <li><Link href="/library/agents"><Icon name="agent" />For agents</Link><span className="muted">Files AI tools read</span></li>
        <li><Link href="/library/files"><Icon name="download" />Files</Link><span className="muted">Every download</span></li>
      </ul>
    </section>
  </>
);

export default LibraryPage;
