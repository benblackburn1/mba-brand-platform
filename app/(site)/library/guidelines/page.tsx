import type { Metadata } from 'next';
import CopyValue from '@/components/CopyValue';
import { Chapter, Sub, Dl, Grade } from '@/components/library/Bits';
import { brand, palette, combinations, photos, colourName, logoSrc, graphicSrc, photoSrc, isDark } from '@/lib/brand';
import { logoSvg } from '@/lib/svg';

export const metadata: Metadata = { title: 'Guidelines' };

// The full rules, chapter by chapter, from the 85 guideline frames (sources shown per chapter).
const b = brand;
const CHAPTERS = [
  ['logo', 'Logo'], ['color', 'Colour'], ['type', 'Type'], ['imagery', 'Imagery'], ['graphics', 'Graphic elements'],
  ['layout', 'Layout'], ['voice', 'Voice and writing'], ['applications', 'Applications'],
] as const;

const variantLabel: Record<string, string> = {
  primary: 'Primary logo', logomark: 'Logomark', logotype: 'Logotype', 'mba-logo': 'MBA logo', 'mba-letters': 'MBA letters',
  'submark-civil': 'Civil submark', 'submark-structural': 'Structural submark', 'submark-geotechnical': 'Geotechnical submark',
  'submark-civil-stacked': 'Civil, stacked', 'submark-structural-stacked': 'Structural, stacked', 'submark-geotechnical-stacked': 'Geotechnical, stacked',
};
const variantRule = Object.fromEntries(b.logo.variants.map((v) => [v.id, v.rule]));
const grounds = [
  { bg: 'white', fg: 'red', label: 'Red on White' }, { bg: 'red', fg: 'white', label: 'White on Red' },
  { bg: 'maroon', fg: 'red', label: 'Red on Maroon' }, { bg: 'maroon', fg: 'white', label: 'White on Maroon' },
  { bg: 'steel-blue', fg: 'black', label: 'Black on Steel Blue' }, { bg: 'slate', fg: 'black', label: 'Black on Slate' },
];
const photoGroups = b.imagery.categories.map((c) => ({ ...c, items: photos.filter((p) => p.category === c.id) }));

const GuidelinesPage = () => (
  <>
    <header className="page-head">
      <h1 className="page-h1">Guidelines</h1>
      <p className="page-sub">Every MBA brand rule, from the design and writing guides.</p>
      <nav className="toc" aria-label="Chapters">
        {CHAPTERS.map(([id, name], i) => <a key={id} href={`#${id}`}><span className="num">{i + 1}</span>{name}</a>)}
      </nav>
    </header>

    <div className="chapters">
      <Chapter id="logo" n="3.1" title="Logo" note="Locked artwork. Never redraw or alter it." source="3.1.1 to 3.1.5, 4.2.1">
        <div className="logo-grid">
          {b.logo.files.map((f) => (
            <figure key={f.id} className="logo-tile">
              <div className={`logo-stage${f.id.includes('stacked') || f.id === 'logomark' ? ' is-compact' : ''}`} style={{ color: 'var(--color-red)', background: 'var(--color-white)' }} dangerouslySetInnerHTML={{ __html: logoSvg(f.id, variantLabel[f.id]) }} />
              <figcaption>
                <span className="logo-name">{variantLabel[f.id]}</span>
                {variantRule[f.id] ? <span className="muted">{variantRule[f.id]}</span> : null}
                <div className="dl-row">
                  <Dl href={logoSrc(f.id, 'red')} label="SVG" />
                  <Dl href={logoSrc(f.id, 'red', 'png')} label="PNG" />
                  {f.colourways.filter((c) => c !== 'red').map((c) => <Dl key={c} href={logoSrc(f.id, c, 'png')} label={colourName(c)} />)}
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
        <Sub title="Submarks">
          <p className="prose">{variantRule.submarks}</p>
        </Sub>
        <Sub title="Colour">
          <div className="ground-grid">
            {grounds.map((g) => (
              <figure key={g.label} className="ground" style={{ background: `var(--color-${g.bg})`, color: `var(--color-${g.fg})` }}>
                <span className="ground-logo" dangerouslySetInnerHTML={{ __html: logoSvg('primary', g.label) }} />
                <figcaption style={{ color: isDark(palette.find((p) => p.id === g.bg)!.hex) ? 'var(--color-white)' : 'var(--color-black)' }}>{g.label}</figcaption>
              </figure>
            ))}
          </div>
          <ul className="rule-list">{b.logo.colour_rules.map((r) => <li key={r}>{r}</li>)}</ul>
        </Sub>
        <Sub title="Size and avatars">
          <div className="avatar-row">
            <span className="avatar sq" dangerouslySetInnerHTML={{ __html: logoSvg('logomark', 'Square avatar') }} />
            <span className="avatar ci" dangerouslySetInnerHTML={{ __html: logoSvg('logomark', 'Round avatar') }} />
            <p className="prose">{b.logo.avatar}</p>
          </div>
          <p className="prose"><strong>Minimum size:</strong> {b.logo.min_size.value}. <span className="muted">{b.logo.min_size.source}</span></p>
        </Sub>
        <Sub title="Don&apos;t">
          <ul className="rule-list">{b.logo.donts.map((r) => <li key={r}>{r}</li>)}</ul>
        </Sub>
      </Chapter>

      <Chapter id="color" n="3.3" title="Colour" note={b.color.intro} source="3.3.1 to 3.3.4">
        <div className="swatch-grid">
          {palette.map((c) => (
            <figure key={c.id} className="swatch" data-testid="swatch">
              <div className={`swatch-chip${c.id === 'white' ? ' edge' : ''}`} style={{ background: `var(--color-${c.id})`, color: isDark(c.hex) ? 'var(--color-white)' : 'var(--color-black)' }}>
                <span>{c.name}</span>
                <span className="mono-k" style={{ color: 'inherit' }}>{c.role}</span>
              </div>
              <div className="swatch-meta">
                <CopyValue label="Hex" value={c.hex} />
                <CopyValue label="RGB" value={c.rgb} />
                <CopyValue label="CMYK" value={c.cmyk} />
                <CopyValue label="Pantone" value={c.pantone} />
              </div>
              <figcaption className="swatch-use">{c.use}{'pantone_note' in c && c.pantone_note ? <span className="note"> {c.pantone_note}</span> : null}</figcaption>
            </figure>
          ))}
        </div>
        <p className="muted small-note">{b.color.share_note}</p>
        <Sub title="Pairs and contrast">
          <div className="combo-grid">
            {combinations.map((c) => (
              <figure key={`${c.fg}-${c.bg}`} className="combo" data-grade={c.grade}>
                <div className="combo-chip" style={{ background: `var(--color-${c.bg})`, color: `var(--color-${c.fg})` }}><span>Full Support.</span></div>
                <figcaption>
                  <span>{colourName(c.fg)} on {colourName(c.bg)}</span>
                  <span className="combo-meta"><span className="mono">{c.ratio.toFixed(2)}:1</span><Grade grade={c.grade} text={c.text} /></span>
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="prose">The guide approves all eight pairs. White on Steel Blue and White on Slate fall below WCAG contrast, so use them for shapes and logos only, never for text. Red with White and Red on Maroon pass for large text only, so keep body copy Black or White on Maroon.</p>
        </Sub>
        <Sub title="Colour overlays">
          <p className="prose">{b.color.overlays.intro}</p>
          <div className="overlay-grid">
            {b.color.overlays.recipes.map((r, i) => (
              <figure key={r.sector} className="overlay">
                <div className={`overlay-img ov-${r.colour}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photoSrc(['site-concrete-bw', 'site-walk-bw', 'site-steel-bw'][i], true)} alt="" aria-hidden="true" loading="lazy" />
                  <span className="overlay-name" style={{ color: r.colour === 'maroon' ? 'var(--color-white)' : 'var(--color-black)' }}>{r.sector}</span>
                </div>
                <figcaption><ol className="steps">{r.steps.map((s) => <li key={s}>{s}</li>)}</ol></figcaption>
              </figure>
            ))}
          </div>
        </Sub>
      </Chapter>

      <Chapter id="type" n="3.2" title="Type" note="Aeonik for everything, Aeonik Fono for details." source="3.2.1, 3.2.3, 4.2.2">
        <div className="type-hero">
          <span className="type-aa">Aa</span>
          <div className="type-fams">
            {b.type.families.map((f) => (
              <div key={f.id} className={`type-fam fam-${f.id}`}>
                <p className="type-name">{f.name}</p>
                <p className="muted">{f.why}</p>
                <p className="mono-k">Weights: {f.weights.join(', ')}. Shown here in {f.web}.</p>
              </div>
            ))}
          </div>
        </div>
        <div className="type-scale">
          {b.type.scale.map((s) => (
            <div key={s.id} className="type-row">
              <div className="type-row-meta"><span className="mono-k">{s.name}</span><span className="muted">{s.print}</span></div>
              <p className={`type-sample ts-${s.id}`}>{s.id === 'info' ? 'mbasei.com/structural-engineering' : s.id === 'headline' ? 'From the Ground Up.' : s.id === 'subhead' ? 'Comprehensive service from start to finish.' : b.messaging.one_liners.mba}</p>
              <p className="type-use muted">{s.use}</p>
            </div>
          ))}
        </div>
        <ul className="rule-list">{b.type.rules.map((r) => <li key={r}>{r}</li>)}</ul>
        <Sub title="Licensing">
          {b.type.families.map((f) => <p key={f.id} className="prose">{f.licence}</p>)}
        </Sub>
      </Chapter>

      <Chapter id="imagery" n="3.4" title="Imagery" note="Black and white with colour. Office, on site and finished work." source="3.4.1 to 3.4.3, 2.2">
        <ul className="rule-list">{b.imagery.rules.map((r) => <li key={r}>{r}</li>)}</ul>
        {photoGroups.map((g) => (
          <Sub key={g.id} title={g.name}>
            <div className={`photo-grid pg-${g.id}`}>
              {g.items.map((p) => (
                <a key={p.id} href={photoSrc(p.id)} download className="photo" title={`Download: ${p.alt}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photoSrc(p.id, true)} alt={p.alt} loading="lazy" />
                </a>
              ))}
            </div>
          </Sub>
        ))}
        <p className="muted small-note">{b.imagery.not_used}</p>
      </Chapter>

      <Chapter id="graphics" n="3.5" title="Graphic elements" note="Shapes and the outlined mark, over low-contrast photos." source="3.5.1 to 3.5.3">
        <div className="geo-row">
          {['geometric-1', 'geometric-2', 'geometric-3'].map((g) => (
            <figure key={g} className="geo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={graphicSrc(g, 'red')} alt={`Geometric shape ${g.slice(-1)}`} />
              <div className="dl-row"><Dl href={graphicSrc(g, 'red')} label="SVG" /><Dl href={graphicSrc(g, 'red', 'png')} label="PNG" /></div>
            </figure>
          ))}
        </div>
        <div className="geo-demos">
          <figure className="geo-demo">
            <div className="geo-crop">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photoSrc('site-walk-bw', true)} alt="Engineers on site with a cropped Red shape" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="geo-shape" src={graphicSrc('geometric-2', 'red')} alt="" aria-hidden="true" />
            </div>
            <figcaption>Crop the shape so it adds to the photo.</figcaption>
          </figure>
          <figure className="geo-demo">
            <div className="geo-crop is-outline">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photoSrc('site-rebar', true)} alt="Rebar on site under the outlined logomark" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="geo-outline" src={graphicSrc('outlined-mark', 'white')} alt="" aria-hidden="true" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="geo-logotype" src={logoSrc('logotype', 'white')} alt="" aria-hidden="true" />
            </div>
            <figcaption>Outlined mark used large, with the logotype on the piece.</figcaption>
          </figure>
        </div>
        <ul className="rule-list">{b.graphics.rules.map((r) => <li key={r}>{r}</li>)}</ul>
      </Chapter>

      <Chapter id="layout" n="1.0" title="Layout" note="Alignment, contrast and hierarchy, then the brand's design features." source="1.1 to 1.3, 2.1, 2.2, Design Checklist">
        <div className="grid three">
          {b.principles.items.map((p, i) => (
            <article key={p.name} className="card">
              <span className="num big">1.{i + 1}</span>
              <h3>{p.name}</h3>
              <p className="muted">{p.rule}</p>
            </article>
          ))}
        </div>
        <Sub title="Design features">
          <div className="feature-grid">
            {b.features.items.map((f) => (
              <article key={f.id} className={`feature ft-${f.id}`}>
                <div className="feature-viz" aria-hidden="true"><i /><i /><i /></div>
                <h4>{f.name}</h4>
                <p className="muted">{f.rule}</p>
                {f.share ? <p className="mono-k">Guide: {f.share}</p> : null}
              </article>
            ))}
          </div>
        </Sub>
        <Sub title="Grid">
          <p className="prose">{b.grid.note}</p>
        </Sub>
        <Sub title="Before it ships">
          <p className="prose">{b.voice.checklist.intro}</p>
          <ul className="check-list">{b.voice.checklist.items.map((c) => <li key={c}>{c}</li>)}</ul>
        </Sub>
      </Chapter>

      <Chapter id="voice" n="2.0" title="Voice and writing" note="How MBA talks about itself, from the Writing Guide." source="Writing Guide 2.1 to 3.4">
        <div className="msg-core">
          <span className="mono-k">Core message</span>
          <p className="msg-core-h">{b.messaging.core.name}.</p>
          <p className="msg-core-l">{b.messaging.core.line}</p>
          <p className="prose muted">{b.messaging.core.overview}</p>
          <div className="tags">{b.messaging.core.headlines.map((h) => <span key={h} className="tag">{h}</span>)}</div>
        </div>
        <div className="grid three">
          {b.messaging.supporting.map((m) => (
            <article key={m.id} className="card">
              <span className="mono-k">Supporting message</span>
              <h3>{m.name}</h3>
              <p>{m.line}</p>
              <div className="tags">{m.headlines.map((h) => <span key={h} className="tag">{h}</span>)}</div>
            </article>
          ))}
        </div>
        <Sub title="Style">
          <div className="do-dont">
            <div><span className="mono-k">Do</span><ul className="rule-list">{b.voice.style.do.map((x) => <li key={x}>{x}</li>)}</ul></div>
            <div><span className="mono-k">Don&apos;t</span><ul className="rule-list">{b.voice.style.dont.map((x) => <li key={x}>{x}</li>)}</ul></div>
          </div>
          <ul className="rule-list tips">{b.voice.tips.map((t) => <li key={t.name}><span><strong>{t.name}.</strong> {t.rule}</span></li>)}</ul>
        </Sub>
        <Sub title="One-liners">
          <CopyValue variant="block" value={b.messaging.one_liners.mba}><span className="mono-k">MBA Engineers</span><br />{b.messaging.one_liners.mba}</CopyValue>
          <div className="grid three">
            {(['civil', 'structural', 'geotechnical'] as const).map((k) => (
              <CopyValue key={k} variant="block" value={b.messaging.one_liners[k]}><span className="mono-k">{k}</span><br />{b.messaging.one_liners[k]}</CopyValue>
            ))}
          </div>
        </Sub>
        <Sub title="About us">
          <CopyValue variant="block" value={b.messaging.about.text}>{b.messaging.about.text}</CopyValue>
        </Sub>
        <Sub title="Empathy statements">
          <ul className="rule-list">{b.messaging.empathy.statements.map((s) => <li key={s}>{s}</li>)}</ul>
        </Sub>
        <Sub title="Keywords and phrases">
          <div className="tags">{b.messaging.keywords.map((k) => <span key={k} className="tag">{k}</span>)}</div>
        </Sub>
        <p className="muted small-note">{b.voice.not_used}</p>
      </Chapter>

      <Chapter id="applications" n="4.0" title="Applications" note="The brand in use, from reports to hard hats." source="4.1 to 4.6, File Types">
        <div className="app-imgs">
          {b.applications.images.map((a) => (
            <figure key={a.id} className="app-img">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/assets/applications/${a.id}.jpg`} alt={a.alt} loading="lazy" />
            </figure>
          ))}
        </div>
        <div className="app-list">
          {b.applications.items.map((a) => (
            <div key={a.name} className="app-row">
              <span className="mono-k">{a.group}</span>
              <strong>{a.name}</strong>
              <span className="muted">{a.rule}</span>
            </div>
          ))}
        </div>
        <Sub title="File types">
          <div className="grid three">
            {b.applications.file_types.map((f) => <article key={f.use} className="card"><h3>{f.use}</h3><p className="muted">{f.types}</p></article>)}
          </div>
        </Sub>
      </Chapter>
    </div>
  </>
);

export default GuidelinesPage;
