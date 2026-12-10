// The five MBA Systems frames, rebuilt in HTML and CSS. Positions and sizes are Figma's, expressed in container
// units so each cover scales with its column: 56:2285, 56:2429, 56:2339 (599 x 757) and 51:290, 51:325 (612 x 792).
// Third-party names and project numbers from the Figma file are replaced with neutral placeholders.

const Cross = ({ className }: { className: string }) => (
  <svg className={`sx-cross ${className}`} viewBox="0 0 16 16" aria-hidden="true"><path d="M0 8h16M8 0v16" /></svg>
);

export interface IsoCoverProps { title: [string, string]; illustration: string; alt: string; box: { top: number; left: number; width: number; height: number }; logo: string; testid?: string }

export const IsoCover = ({ title, illustration, alt, box, logo, testid }: IsoCoverProps) => (
  <figure className="sx-iso" data-testid={testid}>
    <div className="sx-iso-band" />
    <span className="sx-iso-logo" dangerouslySetInnerHTML={{ __html: logo }} />
    <p className="sx-iso-h">{title[0]}<br />{title[1]}</p>
    <p className="sx-iso-meta sx-meta-1">Project<br />Name</p>
    <p className="sx-iso-meta sx-meta-2">Version<br />#01253</p>
    <Cross className="tl" /><Cross className="tr" /><Cross className="bl" /><Cross className="br" />
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img className="sx-iso-ill" src={illustration} alt={alt} style={{ top: `${box.top}%`, left: `${box.left}%`, width: `${box.width}%`, height: `${box.height}%` }} />
  </figure>
);

export const ReportCover = ({ slate, photo, logo, testid }: { slate?: boolean; photo: string; logo: string; testid?: string }) => (
  <figure className={`sx-rep${slate ? ' is-slate' : ''}`} data-testid={testid}>
    <span className="sx-rep-logo" dangerouslySetInnerHTML={{ __html: logo }} />
    <p className="sx-rep-h">Report of Subsurface<br />Exploration and Geotechnical<br />Engineering Evaluation</p>
    <p className="sx-rep-addr">Project name and location, city, state</p>
    <p className="sx-rep-mono sx-rep-num">MBA PROJECT NUMBER:<br /><br />00-000.00</p>
    <p className="sx-rep-mono sx-rep-date">Month 00, 0000</p>
    <p className="sx-rep-mono sx-rep-for">PREPARED FOR:<br /><br />Client Name<br />Firm Name<br />Street Address<br />City, State</p>
    <div className="sx-rep-photo">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo} alt="Placeholder photo of pipe runs under a ceiling" loading="lazy" />
    </div>
    {slate ? (<><Cross className="rtl" /><Cross className="rtr" /><Cross className="rbl" /><Cross className="rbr" /></>) : null}
  </figure>
);
