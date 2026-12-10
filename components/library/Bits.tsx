import Link from 'next/link';
import Icon from '@/components/Icon';

// Small shared pieces for the Library pages.
export const Dl = ({ href, label, testid }: { href?: string; label: string; testid?: string }) =>
  href ? <a className="dl" href={href} download data-testid={testid}><Icon name="download" />{label}</a> : null;

export const RulesLink = ({ anchor, label = 'Rules' }: { anchor: string; label?: string }) => (
  <Link className="rules-link" href={`/library/guidelines#${anchor}`}>{label}<Icon name="arrow" /></Link>
);

/** A guideline chapter in the guide's own layout: red number, bold title, a short note, a hairline, then content. */
export const Chapter = ({ id, n, title, note, source, children }: { id: string; n: string; title: string; note?: string; source?: string; children: React.ReactNode }) => (
  <section id={id} className="chapter split" aria-labelledby={`${id}-h`}>
    <div className="split-l">
      <span className="sec-n">{n}</span>
      <h2 id={`${id}-h`}>{title}</h2>
      {note ? <p>{note}</p> : null}
      {source ? <p className="src">Figma {source}</p> : null}
    </div>
    <div className="split-r">{children}</div>
  </section>
);

export const Sub = ({ id, n, title, children }: { id?: string; n?: string; title: string; children: React.ReactNode }) => (
  <div className="sub" id={id}>
    <h3 className="sub-h">{n ? <span className="num">{n}</span> : null}{title}</h3>
    {children}
  </div>
);

export const Grade = ({ grade, text }: { grade: string; text: string }) => (
  <span className={`badge ${grade === 'fail' ? 'no' : grade === 'AA-large' ? 'warn' : 'ok'}`} title={`WCAG ${grade}`}>{text}</span>
);
