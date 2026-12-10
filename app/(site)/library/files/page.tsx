import type { Metadata } from 'next';
import { Dl } from '@/components/library/Bits';
import { brand, inst, photos, systems, formatBytes, photoSrc } from '@/lib/brand';

export const metadata: Metadata = { title: 'Files' };

// Every download in one list: the pack, logos by colourway, graphics, palette and tokens, photos, MBA Systems.
const byVariant = (group: string) => {
  const out = new Map<string, typeof inst.logoFiles>();
  for (const f of inst.logoFiles.filter((x) => x.group === group)) out.set(f.variant, [...(out.get(f.variant) ?? []), f]);
  return [...out.entries()];
};
const label = (v: string) => v.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase());

const FilesPage = () => (
  <>
    <header className="page-head">
      <h1 className="page-h1">Files</h1>
      <p className="page-sub">Every brand file, by type.</p>
      <div className="dl-row"><Dl href={inst.pack.path} label={`Brand pack, ${formatBytes(inst.pack.bytes)}`} testid="files-pack" /></div>
    </header>

    {([['logos', 'Logos'], ['graphics', 'Graphic elements'], ['systems', `${systems.name} logo`]] as const).map(([g, name]) => (
      <section key={g} className="band" id={g} aria-labelledby={`${g}-h`}>
        <h2 id={`${g}-h`} className="band-h">{name}</h2>
        <div className="file-table" role="table" aria-label={name}>
          {byVariant(g).map(([variant, files]) => (
            <div key={variant} className="file-row" role="row">
              <span role="cell" className="file-name">{label(variant)}</span>
              <span role="cell" className="dl-row">
                {files.map((f) => <Dl key={f.path} href={f.path} label={`${f.colourway.replace('systems-', '')} ${f.format}`} />)}
              </span>
            </div>
          ))}
        </div>
      </section>
    ))}

    <section className="band" id="systems-drawings" aria-labelledby="sd-h">
      <h2 id="sd-h" className="band-h">{systems.name} drawings</h2>
      <div className="file-table">
        {systems.illustrations.map((i) => (
          <div key={i.id} className="file-row"><span className="file-name">{i.name}</span><span className="dl-row"><Dl href={`/assets/systems/${i.id}.svg`} label="SVG" /><Dl href={`/assets/systems/${i.id}.png`} label="PNG" /></span></div>
        ))}
      </div>
    </section>

    <section className="band" id="colour-files" aria-labelledby="cf-h">
      <h2 id="cf-h" className="band-h">Colour and tokens</h2>
      <div className="dl-row">
        <Dl href={`/assets/colors/${inst.brandId}-palette.ase`} label="Palette ASE" />
        <Dl href={`/assets/colors/${inst.brandId}-palette.css`} label="Palette CSS" />
        <Dl href="/tokens.css" label="Tokens CSS" />
        <Dl href="/tokens.json" label="Tokens JSON" />
      </div>
    </section>

    <section className="band" id="photos" aria-labelledby="ph-h">
      <h2 id="ph-h" className="band-h">Photos</h2>
      <div className="photo-grid pg-all">
        {photos.map((p) => (
          <a key={p.id} href={photoSrc(p.id)} download className="photo" title={`Download: ${p.alt}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photoSrc(p.id, true)} alt={p.alt} loading="lazy" />
          </a>
        ))}
      </div>
      <p className="muted small-note">{brand.imagery.photos.length} photos from MBA&apos;s own shoots, 1600 px on the long edge.</p>
    </section>
  </>
);

export default FilesPage;
