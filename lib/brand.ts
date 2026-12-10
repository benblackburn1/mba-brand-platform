// Typed access to this instance: the config, the brand file, the demo data and the generated values. Everything comes
// from lib/instance.json, which scripts/build-brand.mjs writes from platform.json and brands/<id>.config.json.
// Pure (no server-only imports), so client components can read it too.
import instance from '@/lib/instance.json';

export const inst = instance;
export const brandId = instance.brandId;
export const config = instance.config;
export const brand = instance.brand;
export const demo = instance.demo;
export const meta = instance.brand.meta;
export const palette = instance.brand.color.palette;
export const combinations = instance.combinations;
export const systems = instance.brand.systems;
export const messaging = instance.brand.messaging;
export const pillars = [instance.brand.messaging.core, ...instance.brand.messaging.supporting];
export const photos = instance.brand.imagery.photos;
export const studioCredit: string = instance.config.studio_credit;
export const platformName: string = instance.config.platform_name;
export const displayName: string = instance.config.display_name;
export const storageKey = (k: string) => `${instance.config.storage_prefix}-${k}`;

export type Photo = (typeof photos)[number];
export type Pillar = (typeof pillars)[number];
export type Audience = (typeof instance.demo.audiences)[number];
export type Goal = (typeof instance.demo.goals)[number];

export const colourById = (id: string) => [...palette, ...systems.palette].find((c) => c.id === id);
export const colourName = (id: string) => colourById(id)?.name ?? id;
export const photoSrc = (id: string, small = false) => `/assets/photos/${id}${small ? '-sm' : ''}.jpg`;
export const logoSrc = (variant: string, colourway: string, ext: 'svg' | 'png' = 'svg') => `/assets/logos/${colourway}/${variant}.${ext}`;
export const graphicSrc = (variant: string, colourway: string, ext: 'svg' | 'png' = 'svg') => `/assets/graphics/${colourway}/${variant}.${ext}`;
export const logoFile = (group: string, variant: string, colourway: string, format: string) =>
  instance.logoFiles.find((f) => f.group === group && f.variant === variant && f.colourway === colourway && f.format === format);

export const formatBytes = (n = 0) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

// WCAG relative luminance and contrast ratio.
const lin = (v: number) => {
  const s = v / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
export const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
export const contrast = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
export const isDark = (hex: string) => luminance(hex) < 0.2;
