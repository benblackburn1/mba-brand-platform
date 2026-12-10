// Reads a logo SVG from public/ at build time and returns markup that inherits its colour from CSS
// (fill/stroke="currentColor"), so one file renders in every palette colour. Server only.
import 'server-only';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const cache = new Map<string, string>();

export const inlineSvg = (publicPath: string, label: string): string => {
  const key = `${publicPath}|${label}`;
  const hit = cache.get(key);
  if (hit) return hit;
  let s = readFileSync(join(process.cwd(), 'public', publicPath), 'utf8');
  s = s.replace(/fill="#[0-9A-Fa-f]{3,6}"/g, 'fill="currentColor"').replace(/stroke="#[0-9A-Fa-f]{3,6}"/g, 'stroke="currentColor"');
  s = s.replace(/<svg([^>]*?)\s(width|height)="[^"]*"/g, '<svg$1').replace(/<svg([^>]*?)\s(width|height)="[^"]*"/g, '<svg$1');
  s = s.replace(/<svg/, `<svg role="img" aria-label="${label}" preserveAspectRatio="xMidYMid meet"`);
  cache.set(key, s);
  return s;
};

export const logoSvg = (variant: string, label: string) => inlineSvg(`/assets/logos/red/${variant}.svg`, label);
export const graphicSvg = (variant: string, label: string) => inlineSvg(`/assets/graphics/red/${variant}.svg`, label);
export const systemsLogoSvg = () => inlineSvg('/assets/systems/black/systems-logo.svg', 'MBA Systems');
