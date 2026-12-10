// 16 px stroke icons, drawn inside a 16 x 16 viewBox.
const PATHS: Record<string, string> = {
  edit: '<path d="M10.5 2.8l2.7 2.7-7.7 7.7H2.8v-2.7z"/><path d="M9 4.3l2.7 2.7"/>',
  plus: '<path d="M8 3v10M3 8h10"/>',
  reset: '<path d="M3 8a5 5 0 1 0 1.5-3.6"/><path d="M3 2.5v2.8h2.8"/>',
  export: '<path d="M8 10V2.4M5 5.2L8 2.2l3 3M3 13.4h10"/>',
  image: '<rect x="2" y="3" width="12" height="10"/><circle cx="6" cy="6.5" r="1.2"/><path d="M2 11.5l3.5-3 3 2.5 2-1.5 3.5 3"/>',
  arrow: '<path d="M3 8h10M9 4l4 4-4 4"/>',
  users: '<circle cx="6" cy="5.5" r="2.3"/><path d="M2 13.5c.4-2.3 2-3.6 4-3.6s3.6 1.3 4 3.6"/><path d="M10.5 3.4a2.2 2.2 0 0 1 0 4.2M12 9.9c1 .5 1.7 1.7 2 3.6"/>',
  target: '<circle cx="8" cy="8" r="5.8"/><circle cx="8" cy="8" r="3"/><circle cx="8" cy="8" r=".6"/>',
  grid: '<rect x="2" y="2" width="5" height="5"/><rect x="9" y="2" width="5" height="5"/><rect x="2" y="9" width="5" height="5"/><rect x="9" y="9" width="5" height="5"/>',
  search: '<circle cx="7" cy="7" r="4.6"/><path d="M10.4 10.4L14 14"/>',
  foundation: '<path d="M2 13.5h12M3.5 13.5V7l4.5-4 4.5 4v6.5M6.5 13.5V10h3v3.5"/>',
  mark: '<rect x="6.6" y="6.6" width="2.8" height="2.8" rx=".6"/><path d="M8 2.2v1.2M8 12.6v1.2M2.2 8h1.2M12.6 8h1.2M3.9 3.9l1.4 1.4M10.7 10.7l1.4 1.4M12.1 3.9l-1.4 1.4M5.3 10.7l-1.4 1.4"/>',
  swatch: '<rect x="2" y="2" width="5.5" height="12" rx="1"/><path d="M7.5 5.2l4-2.4 2.7 4.6-6.7 4"/>',
  type: '<path d="M3 13.5L8 2.5l5 11M5.2 9.6h5.6"/>',
  voice: '<path d="M2.5 3.5h11v7h-6l-3 2.5v-2.5h-2z"/>',
  camera: '<rect x="2" y="5" width="12" height="8.5"/><circle cx="8" cy="9.2" r="2.1"/><path d="M5.8 5l.9-2h2.6l.9 2"/>',
  wave: '<path d="M1.6 8h2.4l1.6-4.4 3 8.8 1.6-4.4h4.2"/>',
  layers: '<path d="M8 2l6 3-6 3-6-3z"/><path d="M2 8l6 3 6-3M2 11l6 3 6-3"/>',
  download: '<path d="M8 2.4v7.6M5 7.2L8 10.2l3-3M3 13.4h10"/>',
  doc: '<path d="M4 2h5.5L12 4.5V14H4z"/><path d="M9.5 2v2.5H12M6 8h4M6 10.5h4"/>',
  cube: '<path d="M8 2l5.2 3v6L8 14l-5.2-3V5z"/><path d="M2.8 5L8 8l5.2-3M8 8v6"/>',
  spark: '<path d="M8 2v12M2 8h12M4 4l8 8M12 4l-8 8"/>',
  check: '<path d="M3 8.5l3 3 7-7"/>',
  calendar: '<rect x="2" y="3.5" width="12" height="10.5"/><path d="M2 6.5h12M5 2v3M11 2v3"/>',
  code: '<path d="M5.5 4.5L2 8l3.5 3.5M10.5 4.5L14 8l-3.5 3.5"/>',
  agent: '<rect x="3" y="5" width="10" height="8" rx="1.5"/><path d="M8 2.5V5M6 9h.01M10 9h.01"/>',
  log: '<path d="M3 3.5h10M3 6.5h10M3 9.5h7M3 12.5h5"/>',
  menu: '<path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11"/>',
  sun: '<circle cx="8" cy="8" r="3"/><path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M12.6 3.4l-1 1M4.4 11.6l-1 1"/>',
  moon: '<path d="M13.5 9.6A5.6 5.6 0 1 1 6.4 2.5a4.4 4.4 0 0 0 7.1 7.1z"/>',
  close: '<path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/>',
  ext: '<path d="M6 3H3v10h10v-3M9 3h4v4M13 3L7.5 8.5"/>',
  book: '<path d="M2.5 3h4.2A1.8 1.8 0 0 1 8.5 4.8V14a1.5 1.5 0 0 0-1.5-1.5H2.5zM13.5 3H9.3a1.8 1.8 0 0 0-1.8 1.8V14A1.5 1.5 0 0 1 9 12.5h4.5z"/>',
  chat: '<path d="M2.5 3h11v7.5H9l-3.5 2.8v-2.8h-3z"/><path d="M5 6h6M5 8h4"/>',
  globe: '<circle cx="8" cy="8" r="5.8"/><path d="M2.2 8h11.6M8 2.2c1.7 1.6 2.6 3.6 2.6 5.8S9.7 12.2 8 13.8C6.3 12.2 5.4 10.2 5.4 8S6.3 3.8 8 2.2z"/>',
  box: '<path d="M2.5 5L8 2.5 13.5 5v6.5L8 14l-5.5-2.5z"/><path d="M2.5 5L8 7.5 13.5 5M8 7.5V14M5.2 3.8l5.5 2.5"/>',
  copy: '<rect x="5" y="5" width="8.5" height="8.5"/><path d="M2.5 10.5v-8h8"/>',
};

const Icon = ({ name, className = 'ico' }: { name: string; className?: string }) => (
  <svg className={className} viewBox="0 0 16 16" aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{ __html: PATHS[name] ?? '' }} />
);

export default Icon;
