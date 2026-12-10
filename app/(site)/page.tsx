import Link from 'next/link';
import Icon from '@/components/Icon';
import Tag from '@/components/Tag';
import { PositioningLine, Audiences, Goals, MarketMap, EditBar } from '@/components/overview/OverviewBoard';
import { brand, demo, systems, pillars } from '@/lib/brand';
import { systemsLogoSvg } from '@/lib/svg';

// Overview: what MBA stands for and who it serves, the audiences and what we say to each, the business goals
// (editable), the market map (editable) and the MBA Systems division. Data: brand/mba-demo.json and the brand file.
const ov = demo.overview;

const Overview = () => (
  <>
    <section className="ov-top" aria-labelledby="ov-h">
      <p className="label">{ov.label}</p>
      <h1 id="ov-h" className="ov-h1">{ov.stands_for}</h1>
      <p className="ov-line">{ov.stands_for_line}</p>
      <dl className="ov-facts">
        <div><dt className="mono-k">Who we serve</dt><dd>{ov.who}</dd></div>
        <div><dt className="mono-k">Purpose</dt><dd>{brand.dna.purpose}</dd></div>
        <div><dt className="mono-k">Services</dt><dd>{ov.services.join(', ')}</dd></div>
      </dl>
      <PositioningLine hint={ov.positioning_hint} />
    </section>

    <section className="band" aria-labelledby="pil-h">
      <div className="band-head"><h2 id="pil-h" className="band-h"><span className="num">01</span>What we say</h2></div>
      <div className="pillars">
        {pillars.map((p, i) => (
          <article key={p.id} className={`pillar${i === 0 ? ' is-core' : ''}`}>
            <span className="mono-k">{i === 0 ? 'Core message' : 'Supporting'}</span>
            <h3>{p.name}</h3>
            <p>{p.line}</p>
          </article>
        ))}
      </div>
    </section>

    <section className="band" aria-labelledby="aud-h">
      <div className="band-head">
        <h2 id="aud-h" className="band-h"><span className="num">02</span>Who we talk to</h2>
        <Tag kind="editable">Messages editable</Tag>
      </div>
      <Audiences />
    </section>

    <section className="band ov-editable" aria-labelledby="goals-h">
      <div className="band-head"><h2 id="goals-h" className="band-h"><span className="num">03</span>Business goals</h2></div>
      <EditBar />
      <Goals />
    </section>

    <section className="band" aria-labelledby="map-h">
      <div className="band-head">
        <h2 id="map-h" className="band-h"><span className="num">04</span>Where MBA can win</h2>
        <Tag kind="editable">Placeholder map</Tag>
      </div>
      <p className="muted band-note">{demo.map.note}</p>
      <MarketMap />
    </section>

    <section className="band" aria-labelledby="div-h">
      <div className="band-head"><h2 id="div-h" className="band-h"><span className="num">05</span>Division</h2></div>
      <Link href={demo.division.href} className="division-card" data-testid="division-card">
        <span className="division-logo" dangerouslySetInnerHTML={{ __html: systemsLogoSvg() }} />
        <span className="division-line">{demo.division.line}</span>
        <span className="division-go">See the {systems.name} standards<Icon name="arrow" /></span>
      </Link>
    </section>
  </>
);

export default Overview;
