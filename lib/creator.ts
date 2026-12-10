// The social creator's templates, drawn on a canvas. One drawing serves both the live preview and the PNG export.
// Templates follow the MBA guide (4.2.2 Posts, 3.5 Graphic Elements, 4.1.2 Postcards, 2.2 Expressive) and the
// MBA Systems covers (56:2285, 51:290, 51:325). Colours come from the brand file via CSS variables at draw time.

export type BrandKey = 'mba' | 'systems';
export type FormatId = 'square' | 'portrait' | 'story' | 'landscape';
export interface Format { id: FormatId; name: string; w: number; h: number; note: string }
export interface TemplateDef { id: string; brand: BrandKey; name: string; note: string; image: 'photo' | 'illustration' | 'none' | 'optional'; grounds?: string[] }
export interface Design {
  brand: BrandKey; template: string; format: FormatId; headline: string; body: string; image: string; ground: string;
}

export const FORMATS: Format[] = [
  { id: 'square', name: 'Square', w: 1080, h: 1080, note: 'LinkedIn or Instagram, 1080 x 1080' },
  { id: 'portrait', name: 'Portrait', w: 1080, h: 1350, note: 'Instagram or LinkedIn, 1080 x 1350' },
  { id: 'story', name: 'Story', w: 1080, h: 1920, note: 'Stories and reels, 1080 x 1920' },
  { id: 'landscape', name: 'Landscape', w: 1200, h: 627, note: 'LinkedIn link post, 1200 x 627' },
];

export const TEMPLATES: TemplateDef[] = [
  { id: 'photo-headline', brand: 'mba', name: 'Photo and headline', note: 'Bold headline over a photo. Guide 4.2.2.', image: 'photo' },
  { id: 'geometric-crop', brand: 'mba', name: 'Geometric crop', note: 'A cropped Red shape over a photo. Guide 3.5.2.', image: 'photo' },
  { id: 'outlined-mark', brand: 'mba', name: 'Outlined mark', note: 'Large message under the outlined logomark. Guide 3.5.3.', image: 'none', grounds: ['steel-blue', 'slate', 'maroon', 'red'] },
  { id: 'statement-block', brand: 'mba', name: 'Statement block', note: 'Photo over a Red block with a boxed line. Guide 4.1.2.', image: 'photo' },
  { id: 'maroon-expressive', brand: 'mba', name: 'Maroon expressive', note: 'Red on Maroon for large headings. Guide 2.2.', image: 'none' },
  { id: 'iso-cover', brand: 'systems', name: 'Isometric cover', note: 'White band, grey panel, one drawing. Systems 56:2285.', image: 'illustration' },
  { id: 'photo-report', brand: 'systems', name: 'Photo report', note: 'Black headline over a black and white photo. Systems 51:290.', image: 'photo' },
  { id: 'slate-report', brand: 'systems', name: 'Slate report', note: 'Slate ground, multiplied photo, crosshairs. Systems 51:325.', image: 'photo' },
];

// Text colour per ground for the outlined-mark template. White on Steel Blue and on Slate fails WCAG, so those
// grounds take Black type (the guide's own Black on Steel Blue and Black on Slate pairs).
export const INK_ON: Record<string, string> = { 'steel-blue': 'black', slate: 'black', maroon: 'white', red: 'white' };

const css = (name: string) => (typeof window === 'undefined' ? '#000' : getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim() || '#000');

const SANS = "'Figtree', ui-sans-serif, system-ui, sans-serif";
const MONO = "'DM Mono', ui-monospace, monospace";

// ---------- image cache ----------
const cache = new Map<string, Promise<HTMLImageElement>>();
export const loadImage = (src: string) => {
  let p = cache.get(src);
  if (!p) {
    p = new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Could not load ${src}`));
      img.src = src;
    });
    cache.set(src, p);
  }
  return p;
};

// ---------- helpers ----------
const wrap = (ctx: CanvasRenderingContext2D, text: string, maxW: number) => {
  const out: string[] = [];
  for (const para of text.split(/\n/)) {
    const words = para.split(/\s+/).filter(Boolean);
    let line = '';
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > maxW && line) { out.push(line); line = w; } else line = test;
    }
    if (line) out.push(line);
  }
  return out;
};

interface TextOpts { x: number; y: number; maxW: number; size: number; minSize?: number; maxLines?: number; weight?: number; color: string; leading?: number; tracking?: number; family?: string; baseline?: 'top' | 'bottom'; maxH?: number }
/** Draws wrapped text, shrinking to fit maxLines and maxH. Returns the block height. */
const text = (ctx: CanvasRenderingContext2D, s: string, o: TextOpts) => {
  const weight = o.weight ?? 400;
  const family = o.family ?? SANS;
  const leading = o.leading ?? 1.1;
  let size = o.size;
  let lines: string[] = [];
  for (;;) {
    ctx.font = `${weight} ${size}px ${family}`;
    if ('letterSpacing' in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${(o.tracking ?? 0) * size}px`;
    lines = wrap(ctx, s, o.maxW);
    const h = lines.length * size * leading;
    const tooMany = o.maxLines ? lines.length > o.maxLines : false;
    const tooTall = o.maxH ? h > o.maxH : false;
    if ((!tooMany && !tooTall) || size <= (o.minSize ?? 12)) break;
    size = Math.max(o.minSize ?? 12, Math.floor(size * 0.92));
  }
  ctx.fillStyle = o.color;
  ctx.textBaseline = 'alphabetic';
  const lh = size * leading;
  const total = lines.length * lh;
  let y = o.baseline === 'bottom' ? o.y - total : o.y;
  for (const l of lines) {
    ctx.fillText(l, o.x, y + size * 0.86);
    y += lh;
  }
  if ('letterSpacing' in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '0px';
  return total;
};

const cover = (ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number, focus = 0.5) => {
  const r = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const sw = w / r;
  const sh = h / r;
  const sx = (img.naturalWidth - sw) * 0.5;
  const sy = (img.naturalHeight - sh) * focus;
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
};

const contain = (ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number) => {
  const r = Math.min(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * r;
  const dh = img.naturalHeight * r;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
};

const logo = (ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number) => {
  const h = (img.naturalHeight / img.naturalWidth) * w;
  ctx.drawImage(img, x, y, w, h);
  return h;
};

const cross = (ctx: CanvasRenderingContext2D, x: number, y: number, s: number, color: string, lw: number) => {
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(x - s / 2, y); ctx.lineTo(x + s / 2, y);
  ctx.moveTo(x, y - s / 2); ctx.lineTo(x, y + s / 2);
  ctx.stroke();
};

const asset = {
  logo: (variant: string, colour: string) => `/assets/logos/${colour}/${variant}.svg`,
  graphic: (variant: string, colour: string) => `/assets/graphics/${colour}/${variant}.svg`,
  systemsLogo: (colour: string) => `/assets/systems/${colour}/systems-logo.svg`,
};
export const imageSrc = (id: string) => (id.startsWith('iso-') ? `/assets/systems/${id}.svg` : id.startsWith('systems-') ? `/assets/systems/${id}.jpg` : `/assets/photos/${id}.jpg`);

// ---------- draw ----------
export const draw = async (canvas: HTMLCanvasElement, d: Design) => {
  const f = FORMATS.find((x) => x.id === d.format) ?? FORMATS[0];
  const W = f.w;
  const H = f.h;
  const land = W > H;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  await Promise.all([document.fonts.load(`700 80px Figtree`), document.fonts.load(`400 40px Figtree`), document.fonts.load(`500 30px 'DM Mono'`)]).catch(() => undefined);
  const C = {
    red: css('red'), maroon: css('maroon'), slate: css('slate'), steel: css('steel-blue'), black: css('black'), white: css('white'),
    sysGrey: css('systems-grey'), sysLight: css('systems-light'),
  };
  const M = Math.round(Math.min(W, H) * 0.065); // outer margin
  const unit = Math.min(W, H) / 1080; // type scale relative to a 1080 px edge
  const img = d.image ? await loadImage(imageSrc(d.image)).catch(() => null) : null;
  ctx.clearRect(0, 0, W, H);

  const headSize = (base: number) => Math.round(base * unit * (land ? 0.9 : 1));
  const bodySize = Math.max(30, Math.round(34 * unit)); // social body no smaller than 14 pt equivalent

  switch (d.template) {
    case 'photo-headline': {
      ctx.fillStyle = C.black; ctx.fillRect(0, 0, W, H);
      if (img) cover(ctx, img, 0, 0, W, H, 0.45);
      const g = ctx.createLinearGradient(0, H * 0.35, 0, H);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.72)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const top = ctx.createLinearGradient(0, 0, 0, H * 0.2);
      top.addColorStop(0, 'rgba(0,0,0,0.35)'); top.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = top; ctx.fillRect(0, 0, W, H * 0.2);
      logo(ctx, await loadImage(asset.logo('primary', 'white')), M, M, Math.round(W * 0.36));
      const maxW = W - M * 2;
      const bodyH = d.body ? text(ctx, d.body, { x: M, y: H - M, maxW: maxW * 0.86, size: bodySize, minSize: 30, maxLines: 3, color: C.white, leading: 1.3, baseline: 'bottom' }) : 0;
      text(ctx, d.headline, { x: M, y: H - M - bodyH - (d.body ? 28 * unit : 0), maxW, size: headSize(land ? 96 : 120), minSize: 48, maxLines: 3, weight: 700, color: C.white, leading: 1.0, tracking: -0.02, baseline: 'bottom' });
      break;
    }
    case 'geometric-crop': {
      ctx.fillStyle = C.slate; ctx.fillRect(0, 0, W, H);
      if (img) {
        cover(ctx, img, 0, 0, W, H, 0.4);
        ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(0, 0, W, H);
      }
      const shape = await loadImage(asset.graphic('geometric-1', 'red'));
      // Place the shape large and let the frame crop it (guide 3.5.2).
      const sw = Math.max(W, H) * 1.35;
      const sh = (shape.naturalHeight / shape.naturalWidth) * sw;
      ctx.drawImage(shape, W - sw * 0.82, H - sh * 0.78, sw, sh);
      logo(ctx, await loadImage(asset.logo('logomark', 'white')), M, M, Math.round(W * 0.2));
      text(ctx, d.headline, { x: W * (land ? 0.5 : 0.42), y: H - M, maxW: W * (land ? 0.5 : 0.58) - M, size: headSize(76), minSize: 40, maxLines: 3, weight: 700, color: C.white, leading: 1.02, tracking: -0.015, baseline: 'bottom' });
      break;
    }
    case 'outlined-mark': {
      const ground = d.ground || 'steel-blue';
      const bg = ({ 'steel-blue': C.steel, slate: C.slate, maroon: C.maroon, red: C.red } as Record<string, string>)[ground] ?? C.steel;
      const ink = INK_ON[ground] === 'black' ? C.black : C.white;
      const inkName = INK_ON[ground] ?? 'white';
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      const outline = await loadImage(asset.graphic('outlined-mark', inkName === 'black' ? 'white' : 'white'));
      ctx.globalAlpha = ground === 'red' || ground === 'maroon' ? 0.55 : 0.9;
      const ow = land ? W * 0.62 : W * 1.02;
      logo(ctx, outline, land ? W - ow - M * 0.4 : -W * 0.01, land ? M : H * 0.1, ow);
      ctx.globalAlpha = 1;
      logo(ctx, await loadImage(asset.logo('logotype', inkName)), M, M, Math.round(W * (land ? 0.2 : 0.3)));
      const bodyH = d.body ? text(ctx, d.body, { x: M, y: H - M, maxW: (W - M * 2) * (land ? 0.45 : 0.9), size: bodySize, minSize: 30, maxLines: 3, color: ink, leading: 1.3, baseline: 'bottom' }) : 0;
      text(ctx, d.headline, { x: M, y: H - M - bodyH - (d.body ? 26 * unit : 0), maxW: (W - M * 2) * (land ? 0.5 : 1), size: headSize(150), minSize: 56, maxLines: 3, weight: 700, color: ink, leading: 0.96, tracking: -0.025, baseline: 'bottom' });
      break;
    }
    case 'statement-block': {
      ctx.fillStyle = C.white; ctx.fillRect(0, 0, W, H);
      const split = land ? 0 : H * 0.46;
      if (land) {
        if (img) { ctx.save(); ctx.filter = 'grayscale(1)'; cover(ctx, img, 0, 0, W * 0.46, H); ctx.restore(); }
        ctx.fillStyle = C.red; ctx.fillRect(W * 0.46, 0, W * 0.54, H);
      } else {
        if (img) { ctx.save(); ctx.filter = 'grayscale(1)'; cover(ctx, img, 0, 0, W, split + 2, 0.4); ctx.restore(); }
        ctx.fillStyle = C.red; ctx.fillRect(0, split, W, H - split);
      }
      const bx = land ? W * 0.46 + M : M;
      const by = land ? M : split + M;
      const bw = land ? W * 0.54 - M * 2 : W - M * 2;
      const markH = Math.round(Math.min(W, H) * 0.07);
      const maxBh = (land ? H : H - split) - M * 2 - markH - M * 0.7;
      const cs = 18 * unit;
      const pad = cs * 2.6;
      // Measure first (drawn off-canvas), so the box hugs its text like the guide's postcard (4.1.2).
      const measure = (dry: boolean, y0: number) => {
        const col = dry ? 'rgba(0,0,0,0)' : C.white;
        const hH = text(ctx, d.headline, { x: bx + pad, y: y0 + pad, maxW: bw - pad * 2, size: headSize(land ? 84 : 84), minSize: 34, maxLines: 4, weight: 700, color: col, leading: 1.06, tracking: -0.015, maxH: maxBh - pad * 2 - (d.body ? 110 * unit : 0) });
        const bH = d.body ? text(ctx, d.body, { x: bx + pad, y: y0 + pad + hH + 22 * unit, maxW: bw - pad * 2, size: bodySize, minSize: 30, maxLines: 3, color: col, leading: 1.3, maxH: maxBh - pad * 2 - hH - 22 * unit }) : 0;
        return hH + (d.body ? 22 * unit + bH : 0);
      };
      const contentH = measure(true, -10000);
      const bh = Math.min(maxBh, Math.max(contentH + pad * 2, maxBh * (land ? 0.7 : 0.5)));
      ctx.strokeStyle = C.white; ctx.lineWidth = Math.max(2, 2 * unit);
      ctx.strokeRect(bx, by, bw, bh);
      for (const [cx, cy] of [[bx + cs * 1.2, by + cs * 1.2], [bx + bw - cs * 1.2, by + cs * 1.2], [bx + cs * 1.2, by + bh - cs * 1.2], [bx + bw - cs * 1.2, by + bh - cs * 1.2]]) cross(ctx, cx, cy, cs, C.white, Math.max(1.5, 1.6 * unit));
      measure(false, by);
      const mark = await loadImage(asset.logo('logomark', 'white'));
      const mw = (mark.naturalWidth / mark.naturalHeight) * markH;
      ctx.drawImage(mark, bx, H - M - markH, mw, markH);
      ctx.font = `500 ${Math.round(30 * unit)}px ${MONO}`; ctx.fillStyle = C.white; ctx.textAlign = 'right';
      ctx.fillText('mbasei.com', bx + bw, H - M - markH * 0.15);
      ctx.textAlign = 'left';
      break;
    }
    case 'maroon-expressive': {
      ctx.fillStyle = C.maroon; ctx.fillRect(0, 0, W, H);
      logo(ctx, await loadImage(asset.logo('logomark', 'red')), M, M, Math.round(W * 0.16));
      const hH = text(ctx, d.headline, { x: M, y: M + Math.round(W * 0.16) * 0.4 + 60 * unit, maxW: W - M * 2, size: headSize(land ? 120 : 150), minSize: 56, maxLines: 4, weight: 700, color: C.red, leading: 0.98, tracking: -0.025, maxH: H * 0.55 });
      if (d.body) text(ctx, d.body, { x: M, y: M + Math.round(W * 0.16) * 0.4 + 60 * unit + hH + 30 * unit, maxW: (W - M * 2) * 0.8, size: bodySize, minSize: 30, maxLines: 4, color: C.white, leading: 1.3 });
      logo(ctx, await loadImage(asset.logo('logotype', 'white')), M, H - M - 40 * unit, Math.round(W * 0.28));
      ctx.font = `500 ${Math.round(28 * unit)}px ${MONO}`; ctx.fillStyle = C.white; ctx.textAlign = 'right';
      ctx.fillText('mbasei.com', W - M, H - M - 4 * unit); ctx.textAlign = 'left';
      break;
    }
    case 'iso-cover': {
      // 56:2285: White band (31% tall at 599 x 757) with logo and a two-line headline, then the light panel.
      const band = land ? H : Math.round(H * (d.format === 'story' ? 0.26 : 0.31));
      ctx.fillStyle = C.white; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = C.sysLight;
      if (land) ctx.fillRect(W * 0.48, 0, W * 0.52, H); else ctx.fillRect(0, band, W, H - band);
      const m = Math.round(W * (land ? 0.035 : 0.04));
      logo(ctx, await loadImage(asset.systemsLogo('systems-grey')), m, m * 0.9, Math.round(W * (land ? 0.2 : 0.284)));
      text(ctx, d.headline, { x: m, y: m * 0.9 + W * 0.075, maxW: (land ? W * 0.48 : W) - m * 2, size: Math.round((land ? 0.06 : 0.094) * W), minSize: 36, maxLines: 3, weight: 700, color: C.sysGrey, leading: 1.1, tracking: -0.02, maxH: (land ? H * 0.7 : band - m * 0.9 - W * 0.09) });
      const px = land ? W * 0.48 : 0;
      const py = land ? 0 : band;
      const pw = land ? W * 0.52 : W;
      const ph = land ? H : H - band;
      const inset = pw * 0.052;
      const cs = Math.max(16, pw * 0.026);
      for (const [cx, cy] of [[px + inset, py + inset], [px + pw - inset, py + inset], [px + inset, py + ph - inset], [px + pw - inset, py + ph - inset]]) cross(ctx, cx, cy, cs, C.sysGrey, Math.max(1.2, pw * 0.0016));
      const meta = (d.body || 'Project name').trim();
      ctx.font = `400 ${Math.round(pw * 0.02)}px ${SANS}`; ctx.fillStyle = C.sysGrey;
      const mx = px + inset - cs / 2;
      const my = py + inset + cs * 1.6;
      const metaLines = wrap(ctx, meta, pw * 0.2);
      metaLines.slice(0, 2).forEach((l, i) => ctx.fillText(l, mx, my + i * pw * 0.022));
      ctx.fillText('Version', mx, my + pw * 0.022 * 3.2);
      ctx.fillText('#01253', mx, my + pw * 0.022 * 4.2);
      if (img) contain(ctx, img, px + pw * 0.18, py + ph * 0.18, pw * 0.64, ph * 0.68);
      break;
    }
    case 'photo-report':
    case 'slate-report': {
      const slate = d.template === 'slate-report';
      ctx.fillStyle = slate ? C.slate : C.white; ctx.fillRect(0, 0, W, H);
      const m = Math.round(W * 0.022 * (land ? 1.4 : 1)) + 8;
      logo(ctx, await loadImage(asset.systemsLogo('black')), m, m, Math.round(W * (land ? 0.2 : 0.28)));
      const headTop = m + W * 0.065;
      const hH = text(ctx, d.headline, { x: m, y: headTop, maxW: (land ? W * 0.5 : W) - m * 2, size: Math.round(W * (land ? 0.05 : 0.065)), minSize: 30, maxLines: 4, weight: 700, color: C.black, leading: 1.1, tracking: -0.02 });
      const metaY = headTop + hH + W * 0.03;
      ctx.font = `400 ${Math.round(W * 0.0165)}px ${SANS}`; ctx.fillStyle = C.black;
      wrap(ctx, (d.body || 'Project name and location').trim(), land ? W * 0.14 : W * 0.3).slice(0, 3).forEach((l, i) => ctx.fillText(l, m, metaY + i * W * 0.02));
      ctx.font = `400 ${Math.round(W * 0.0115)}px ${MONO}`;
      const colX = land ? W * 0.17 : W * 0.5;
      const colGap = land ? W * 0.155 : W * 0.17;
      ctx.fillText('MBA PROJECT NUMBER:', colX, metaY);
      ctx.fillText('00-000.00', colX, metaY + W * 0.028);
      ctx.fillText('PREPARED FOR:', colX + colGap, metaY);
      ctx.fillText('Client name', colX + colGap, metaY + W * 0.028);
      const photoTop = land ? 0 : Math.max(metaY + W * 0.09, H * 0.4);
      if (land) {
        if (img) { ctx.save(); ctx.filter = 'grayscale(1)'; if (slate) ctx.globalCompositeOperation = 'multiply'; cover(ctx, img, W * 0.5, slate ? m : 0, W * 0.5 - (slate ? m : 0), H - (slate ? m * 2 : 0)); ctx.restore(); }
      } else if (img) {
        ctx.save(); ctx.filter = 'grayscale(1)';
        if (slate) { ctx.globalCompositeOperation = 'multiply'; cover(ctx, img, m * 1.4, photoTop, W - m * 2.8, H - photoTop - m * 1.4); }
        else cover(ctx, img, 0, photoTop, W, H - photoTop);
        ctx.restore();
      }
      if (slate) {
        const cs = W * 0.018;
        const x0 = land ? W * 0.5 : m * 1.4; const y0 = land ? m : photoTop; const x1 = land ? W - m : W - m * 1.4; const y1 = land ? H - m : H - m * 1.4;
        for (const [cx, cy] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) cross(ctx, cx, cy, cs, C.black, Math.max(1, W * 0.0012));
      }
      break;
    }
    default:
      ctx.fillStyle = C.white; ctx.fillRect(0, 0, W, H);
  }
};
