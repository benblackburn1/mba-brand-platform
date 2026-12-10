'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Icon from '@/components/Icon';
import { FORMATS, TEMPLATES, INK_ON, draw, imageSrc, type BrandKey, type Design, type FormatId } from '@/lib/creator';
import { useEdits, goalIsSet } from '@/lib/edits';
import { demo, pillars, photos, systems, messaging, colourName } from '@/lib/brand';

// Make: a social post creator. Pick who it is for (and the goal, once goals are set), a format, a template and an
// image; edit the words; preview live; export a PNG. Copy suggestions come from the Writing Guide.

type Draft = (typeof demo.drafts)[number];
const audiences = demo.audiences;

const imagesFor = (brand: BrandKey, kind: string) => {
  if (brand === 'systems') {
    if (kind === 'illustration') return systems.illustrations.map((i) => ({ id: i.id, alt: `${i.name} isometric drawing`, placeholder: false, thumb: imageSrc(i.id) }));
    return [
      ...systems.photos.map((p) => ({ id: p.id, alt: p.alt, placeholder: true, thumb: imageSrc(p.id) })),
      ...photos.filter((p) => p.tone === 'bw').map((p) => ({ id: p.id, alt: p.alt, placeholder: false, thumb: `/assets/photos/${p.id}-sm.jpg` })),
    ];
  }
  return photos.map((p) => ({ id: p.id, alt: p.alt, placeholder: false, thumb: `/assets/photos/${p.id}-sm.jpg` }));
};

const firstImage = (brand: BrandKey, template: string) => {
  const t = TEMPLATES.find((x) => x.id === template);
  if (!t || t.image === 'none') return '';
  return imagesFor(brand, t.image === 'illustration' ? 'illustration' : 'photo')[0]?.id ?? '';
};

const fromDraft = (d: Draft): Design => ({ brand: d.brand as BrandKey, template: d.template, format: d.format as FormatId, headline: d.headline, body: d.body, image: d.photo, ground: (d as Draft & { ground?: string }).ground ?? 'steel-blue' });

const MakeStudio = ({ initialAudience }: { initialAudience: string | null }) => {
  const startAudience = audiences.find((a) => a.id === initialAudience)?.id ?? audiences[0].id;
  const [audience, setAudience] = useState(startAudience);
  const [goal, setGoal] = useState('');
  const [pillar, setPillar] = useState(audiences.find((a) => a.id === startAudience)?.pillar ?? pillars[0].id);
  const [d, setD] = useState<Design>(() => ({ ...fromDraft(demo.drafts[0]), body: audiences.find((a) => a.id === startAudience)?.message ?? demo.drafts[0].body }));
  const [status, setStatus] = useState('');
  const { goals } = useEdits();
  const setGoals = goals.filter(goalIsSet);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const token = useRef(0);

  const tmpl = TEMPLATES.find((t) => t.id === d.template) ?? TEMPLATES[0];
  const fmt = FORMATS.find((f) => f.id === d.format) ?? FORMATS[0];
  const imgKind = tmpl.image === 'illustration' ? 'illustration' : 'photo';
  const images = useMemo(() => imagesFor(d.brand, imgKind), [d.brand, imgKind]);
  const aud = audiences.find((a) => a.id === audience) ?? audiences[0];
  const pil = pillars.find((p) => p.id === pillar) ?? pillars[0];

  // Draw off screen, then copy, so a slow image load never paints a stale design over a newer one.
  useEffect(() => {
    const mine = ++token.current;
    const off = document.createElement('canvas');
    draw(off, d).then(() => {
      const c = canvasRef.current;
      if (!c || mine !== token.current) return;
      c.width = off.width;
      c.height = off.height;
      c.getContext('2d')?.drawImage(off, 0, 0);
      c.dataset.ready = 'true';
      c.dataset.design = `${d.brand}:${d.template}:${d.format}`;
    }).catch(() => undefined);
  }, [d]);

  const set = (patch: Partial<Design>) => setD((cur) => ({ ...cur, ...patch }));
  const pickBrand = (b: BrandKey) => {
    if (b === d.brand) return;
    const t = TEMPLATES.find((x) => x.brand === b)!;
    set({ brand: b, template: t.id, image: firstImage(b, t.id), headline: b === 'systems' ? 'Electrical Systems Layout & Report' : pil.headlines[0], body: b === 'systems' ? 'Project name' : aud.message });
  };
  const pickTemplate = (id: string) => {
    const t = TEMPLATES.find((x) => x.id === id)!;
    const keep = t.image !== 'none' && (t.image === 'illustration') === d.image.startsWith('iso-') && d.image;
    set({ template: id, image: keep ? d.image : firstImage(d.brand, id) });
  };
  const pickAudience = (id: string) => {
    const a = audiences.find((x) => x.id === id)!;
    setAudience(id);
    setPillar(a.pillar);
    if (d.brand === 'mba') set({ body: a.message });
  };
  const openDraft = (dr: Draft) => {
    setAudience(dr.audience);
    setPillar(dr.pillar);
    setD(fromDraft(dr));
    setStatus(`Opened: ${dr.headline}`);
    document.getElementById('make-preview')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const exportPng = () => {
    const c = canvasRef.current;
    if (!c) return;
    c.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${d.brand === 'systems' ? 'mba-systems' : 'mba'}-${d.template}-${d.format}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      setStatus(`Exported ${fmt.w} x ${fmt.h} PNG.`);
    }, 'image/png');
  };

  const headlineIdeas = d.brand === 'systems'
    ? ['Electrical Systems Layout & Report', 'Mechanical Systems Layout & Report', 'Plumbing Systems Layout & Report', ...pil.headlines]
    : pil.headlines;
  const bodyIdeas = d.brand === 'systems'
    ? ['Project name', 'Project name and location']
    : [aud.message, pil.line, ...messaging.empathy.statements.filter((s) => s !== aud.message).slice(0, 2), messaging.proof_lines.lines[0], messaging.one_liners.mba];
  const inkNote = tmpl.id === 'outlined-mark' ? `${INK_ON[d.ground] === 'black' ? 'Black' : 'White'} type on ${colourName(d.ground)}.` : '';

  return (
    <div className="studio">
      <div className="studio-controls" aria-label="Post settings">
        <fieldset className="ctl">
          <legend className="ctl-k">Brand</legend>
          <div className="seg" role="radiogroup" aria-label="Brand">
            <button type="button" role="radio" aria-checked={d.brand === 'mba'} className={d.brand === 'mba' ? 'is-on' : ''} onClick={() => pickBrand('mba')}>MBA Engineers</button>
            <button type="button" role="radio" aria-checked={d.brand === 'systems'} className={d.brand === 'systems' ? 'is-on' : ''} onClick={() => pickBrand('systems')}>{systems.name}</button>
          </div>
        </fieldset>

        <div className="ctl-row">
          <label className="ctl">
            <span className="ctl-k">For</span>
            <select value={audience} onChange={(e) => pickAudience(e.target.value)} data-testid="make-audience">
              {audiences.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
          </label>
          <label className="ctl">
            <span className="ctl-k">Goal</span>
            <select value={goal} onChange={(e) => setGoal(e.target.value)} disabled={!setGoals.length}>
              <option value="">{setGoals.length ? 'No goal' : 'Set goals on Overview'}</option>
              {setGoals.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
          </label>
        </div>

        <fieldset className="ctl">
          <legend className="ctl-k">Format</legend>
          <div className="seg wrap" role="radiogroup" aria-label="Format">
            {FORMATS.map((f) => (
              <button key={f.id} type="button" role="radio" aria-checked={d.format === f.id} className={d.format === f.id ? 'is-on' : ''} onClick={() => set({ format: f.id })} title={f.note}>{f.name}</button>
            ))}
          </div>
          <span className="ctl-note">{fmt.note}</span>
        </fieldset>

        <fieldset className="ctl">
          <legend className="ctl-k">Template</legend>
          <div className="tmpl-list">
            {TEMPLATES.filter((t) => t.brand === d.brand).map((t) => (
              <button key={t.id} type="button" className={`tmpl${d.template === t.id ? ' is-on' : ''}`} aria-pressed={d.template === t.id} onClick={() => pickTemplate(t.id)} data-template={t.id}>
                <span className="tmpl-name">{t.name}</span>
                <span className="tmpl-note">{t.note}</span>
              </button>
            ))}
          </div>
        </fieldset>

        {tmpl.grounds ? (
          <fieldset className="ctl">
            <legend className="ctl-k">Ground</legend>
            <div className="seg wrap" role="radiogroup" aria-label="Ground colour">
              {tmpl.grounds.map((g) => (
                <button key={g} type="button" role="radio" aria-checked={d.ground === g} className={d.ground === g ? 'is-on' : ''} onClick={() => set({ ground: g })}>
                  <i className="chip" style={{ background: `var(--color-${g})` }} aria-hidden="true" />{colourName(g)}
                </button>
              ))}
            </div>
            <span className="ctl-note">{inkNote}</span>
          </fieldset>
        ) : null}

        <label className="ctl">
          <span className="ctl-k">Headline</span>
          <textarea rows={2} value={d.headline} onChange={(e) => set({ headline: e.target.value })} data-testid="make-headline" />
        </label>
        <div className="ideas">
          <span className="ctl-k">From the Writing Guide</span>
          {d.brand === 'mba' ? (
            <div className="seg wrap small" role="radiogroup" aria-label="Message theme">
              {pillars.map((p) => <button key={p.id} type="button" role="radio" aria-checked={pillar === p.id} className={pillar === p.id ? 'is-on' : ''} onClick={() => setPillar(p.id)}>{p.name}</button>)}
            </div>
          ) : null}
          <div className="idea-list">
            {headlineIdeas.map((h) => <button key={h} type="button" className="idea" onClick={() => set({ headline: h })}>{h}</button>)}
          </div>
        </div>

        <label className="ctl">
          <span className="ctl-k">{d.brand === 'systems' ? 'Project line' : 'Body'}</span>
          <textarea rows={3} value={d.body} onChange={(e) => set({ body: e.target.value })} data-testid="make-body" />
        </label>
        <div className="ideas">
          <div className="idea-list">
            {bodyIdeas.map((b) => <button key={b} type="button" className="idea" onClick={() => set({ body: b })}>{b}</button>)}
          </div>
        </div>

        {tmpl.image !== 'none' ? (
          <fieldset className="ctl">
            <legend className="ctl-k">{imgKind === 'illustration' ? 'Illustration' : 'Photo'} from the library</legend>
            <div className="pick-grid">
              {images.map((im) => (
                <button key={im.id} type="button" className={`pick${d.image === im.id ? ' is-on' : ''}${imgKind === 'illustration' ? ' is-ill' : ''}`} aria-pressed={d.image === im.id} onClick={() => set({ image: im.id })} title={im.alt} data-image={im.id}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={im.thumb} alt={im.alt} loading="lazy" />
                  {im.placeholder ? <span className="pick-tag">Stock</span> : null}
                </button>
              ))}
            </div>
          </fieldset>
        ) : null}
      </div>

      <div className="studio-preview" id="make-preview">
        <div className="preview-sticky">
          <div className="preview-head">
            <span className="mono-k">{d.brand === 'systems' ? systems.name : 'MBA Engineers'} / {tmpl.name} / {fmt.w} x {fmt.h}</span>
          </div>
          <div className={`preview-stage fmt-${d.format}`}>
            <canvas ref={canvasRef} className="preview-canvas" aria-label={`Preview: ${d.headline}`} role="img" data-testid="make-canvas" />
          </div>
          <div className="preview-foot">
            <p className="preview-brief">For {aud.name.toLowerCase()}{goal ? `, toward ${setGoals.find((g) => g.id === goal)?.name}` : ''}.</p>
            <button className="btn red" type="button" onClick={exportPng} data-testid="make-export"><Icon name="download" />Export PNG</button>
          </div>
          <p className="preview-status" role="status" aria-live="polite">{status}</p>
        </div>
      </div>

      <section className="drafts" aria-labelledby="drafts-h">
        <h2 id="drafts-h" className="band-h"><span className="num">02</span>Example drafts</h2>
        <div className="draft-grid">
          {demo.drafts.map((dr) => (
            <article key={dr.id} className="draft" data-testid="draft">
              <span className="mono-k">{dr.brand === 'systems' ? systems.name : 'MBA'} / {TEMPLATES.find((t) => t.id === dr.template)?.name}</span>
              <h3>{dr.headline}</h3>
              <p className="muted">For {audiences.find((a) => a.id === dr.audience)?.name.toLowerCase()}. {pillars.find((p) => p.id === dr.pillar)?.name}.</p>
              <button className="btn" type="button" onClick={() => openDraft(dr)}>Open in the maker<Icon name="arrow" /></button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};

export default MakeStudio;
