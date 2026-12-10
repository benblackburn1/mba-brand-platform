import type { Metadata } from 'next';
import CopyValue from '@/components/CopyValue';
import { Dl } from '@/components/library/Bits';
import { inst, displayName } from '@/lib/brand';

export const metadata: Metadata = { title: 'For agents' };

// For agents: the files an AI tool reads before writing or designing for MBA.
const prompt = `You are writing for ${displayName}. Read ${inst.standards} first and follow it. Use only the palette, type and logo files it names. Write in plain, active sentences with no em dashes and no exclamation points.`;
const packFiles = [
  ['CLAUDE.md', 'Read order and hard rules.'],
  ['BRAND.md', 'One-page brand summary.'],
  ['tokens/colors.json', 'Colours with roles and WCAG pairs.'],
  ['tokens/typography.json', 'Typefaces, stand-ins and the hierarchy.'],
  ['logos/manifest.json', 'Every logo file by variant and colourway.'],
  ['voice/principles.md', 'Voice rules from the Writing Guide.'],
  ['voice/examples.md', 'Approved lines and do and don’t pairs.'],
  ['visual/style.md', 'Photography, graphics and layout.'],
  ['gaps.md', 'What the guides leave open.'],
];

const AgentsPage = () => (
  <>
    <header className="page-head">
      <h1 className="page-h1">For agents</h1>
      <p className="page-sub">The files AI tools read before they write or design for MBA.</p>
    </header>

    <section className="band" aria-labelledby="std-h">
      <h2 id="std-h" className="band-h"><span className="num">01</span>Standards file</h2>
      <p className="prose">One Markdown file with the whole brand: who MBA is, voice, colour, type, logo, imagery and the MBA Systems rules.</p>
      <div className="dl-row">
        <Dl href={inst.standards} label={inst.standards.slice(1)} testid="dl-standards" />
        <a className="dl" href={inst.standards} target="_blank" rel="noreferrer">Open</a>
      </div>
      <CopyValue variant="block" value={`${prompt}`}><span className="mono-k">Starter prompt</span><br />{prompt}</CopyValue>
    </section>

    <section className="band" aria-labelledby="pack-h">
      <h2 id="pack-h" className="band-h"><span className="num">02</span>Brand pack</h2>
      <p className="prose">A structured folder for Claude and other tools, inside the download pack under brand-pack/.</p>
      <div className="dl-row"><Dl href={inst.pack.path} label="Download the pack" /></div>
      <div className="file-table">
        {packFiles.map(([f, d]) => <div key={f} className="file-row"><span className="file-name mono">{f}</span><span className="muted">{d}</span></div>)}
      </div>
    </section>

    <section className="band" aria-labelledby="tok-h">
      <h2 id="tok-h" className="band-h"><span className="num">03</span>Tokens</h2>
      <div className="dl-row"><Dl href="/tokens.css" label="tokens.css" /><Dl href="/tokens.json" label="tokens.json" /></div>
    </section>
  </>
);

export default AgentsPage;
