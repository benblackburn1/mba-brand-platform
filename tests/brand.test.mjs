// Checks the brand data and every piece of copy a viewer can read. Run: npm test (after `npm run brand`).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const inst = JSON.parse(read('lib/instance.json'));
const brand = inst.brand;

const walk = (dir, out = []) => {
  for (const n of readdirSync(join(ROOT, dir))) {
    const p = join(dir, n);
    if (statSync(join(ROOT, p)).isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
};
// Strings a viewer sees: brand and demo data (minus source notes), the standards file and JSX text in pages.
const strings = (v, key = '', out = []) => {
  if (typeof v === 'string') { if (!/source|frame|\$comment|path|hex|_note|not_used/.test(key)) out.push(v); }
  else if (Array.isArray(v)) v.forEach((x) => strings(x, key, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) strings(x, k, out);
  return out;
};
const jsxText = () => walk('app').concat(walk('components')).filter((f) => f.endsWith('.tsx'))
  .flatMap((f) => [...read(f).matchAll(/>([^<>{}]*[A-Za-z][^<>{}]*)</g)].map((m) => m[1].trim()).filter((s) => s && !s.includes('=>')));
const copy = [...strings(brand), ...strings(inst.demo), ...jsxText()];

test('the instance is MBA and the studio credit is one config value', () => {
  assert.equal(inst.brandId, 'mba');
  assert.equal(inst.config.studio_credit, 'Build Design Studio');
});

test('palette matches the Figma guide', () => {
  const hex = Object.fromEntries(brand.color.palette.map((c) => [c.id, c.hex]));
  assert.deepEqual(hex, { red: '#F82B00', maroon: '#5E1B0C', slate: '#C1BFB7', 'steel-blue': '#A0BCC9', black: '#000000', white: '#FFFFFF' });
});

test('white on Steel Blue and on Slate are flagged as not for text', () => {
  for (const bg of ['steel-blue', 'slate']) {
    const c = inst.combinations.find((x) => x.fg === 'white' && x.bg === bg);
    assert.equal(c.grade, 'fail');
    assert.equal(c.text, 'not for text');
  }
});

test('every logo file and photo the brand file names exists', () => {
  for (const f of inst.logoFiles) assert.ok(existsSync(join(ROOT, 'public', f.path)), f.path);
  for (const p of brand.imagery.photos) assert.ok(existsSync(join(ROOT, 'public/assets/photos', `${p.id}.jpg`)), p.id);
  assert.ok(existsSync(join(ROOT, 'public/mba.standards.md')));
});

test('copy rules: no em dashes, no exclamation points, no buzzwords', () => {
  const banned = /\b(synergy|synergies|leverage|leverages|disrupt|cutting-edge|unlocks?|quietly)\b|\bruns on\b|\bpowers\b|\bfuels\b|where \w+ meets/i;
  const bad = copy.filter((s) => s.includes('—') || /!(?!=)/.test(s) || banned.test(s));
  assert.deepEqual(bad, []);
  assert.ok(!read('public/mba.standards.md').includes('—'));
});

test('copy rules: no sentence starts with And or But', () => {
  const bad = copy.filter((s) => /(^|[.?]\s+)(And|But)\s/.test(s));
  assert.deepEqual(bad, []);
});

test('nothing a viewer can reach names the previous studio or client', () => {
  const files = [...walk('app'), ...walk('components'), ...walk('lib'), ...walk('brand'), ...walk('public').filter((f) => /\.(md|json|css|svg|txt)$/.test(f))];
  for (const f of files) assert.ok(!/\b(origin|emit)\b/i.test(read(f).replace(/transform-origin/g, '')), f);
});

test('no third-party names or project numbers from the Figma examples', () => {
  const all = copy.join('\n');
  for (const s of ['Nolanda', 'Studio 2H', 'G22-011', 'McCallum', 'Morrison', 'corporatesolutions']) assert.ok(!all.includes(s), s);
});
