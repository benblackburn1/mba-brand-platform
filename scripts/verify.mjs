// Playwright pass over a running server: desktop 1440 and iPhone 13, light and dark. Checks horizontal scroll and
// console errors on every page, edits a goal and checks it survives a reload and a reset, makes and exports a post
// for MBA and for MBA Systems, and saves screenshots at deviceScaleFactor 2.
//   [GUIDE_PASSWORD=<the server's password>] node scripts/verify.mjs [--base http://localhost:3100] [--out ../mba-brand-platform-renders]
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const require = createRequire(import.meta.url);
const load = () => {
  for (const p of ['playwright', process.env.PLAYWRIGHT_PATH, '/opt/npm-tools/node_modules/playwright'].filter(Boolean)) {
    try { return require(p); } catch { /* try the next */ }
  }
  throw new Error('Playwright not found. Set PLAYWRIGHT_PATH.');
};
const { chromium, devices } = load();
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > -1 ? process.argv[i + 1] : d; };
const BASE = arg('--base', 'http://localhost:3100');
const OUT = resolve(arg('--out', join(process.cwd(), '..', 'mba-brand-platform-renders')));
mkdirSync(join(OUT, 'exports'), { recursive: true });

const VIEWPORTS = [
  { id: 'desktop', opts: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 } },
  { id: 'iphone13', opts: { ...devices['iPhone 13'], deviceScaleFactor: 2 } },
];
const THEMES = ['light', 'dark'];
const PAGES = [
  ['overview', '/'], ['make', '/make'], ['library', '/library'], ['guidelines', '/library/guidelines'],
  ['systems', '/library/systems'], ['files', '/library/files'], ['agents', '/library/agents'],
];
const results = [];
const fail = (msg) => { results.push({ ok: false, msg }); console.log(`FAIL ${msg}`); };
const pass = (msg) => { results.push({ ok: true, msg }); console.log(`ok   ${msg}`); };

const pngSize = (file) => { const b = readFileSync(file); return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) }; };

const settle = async (page) => {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 50)); }
    window.scrollTo(0, 0);
    document.querySelectorAll('.reveal').forEach((e) => e.classList.add('in'));
  });
  await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(300);
};

// Full-page JPEG, split into parts when the page is too tall to encode in one image at 2x.
const fullShot = async (page, file) => {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  const w = await page.evaluate(() => document.documentElement.clientWidth);
  const PART = 7000;
  if (h <= PART) return page.screenshot({ path: file, fullPage: true, type: 'jpeg', quality: 82 });
  for (let i = 0, y = 0; y < h; i += 1, y += PART) {
    await page.screenshot({ path: file.replace(/\.jpg$/, `-part${i + 1}.jpg`), fullPage: true, clip: { x: 0, y, width: w, height: Math.min(PART, h - y) }, type: 'jpeg', quality: 82 });
  }
};

// The site sits behind a shared password. With GUIDE_PASSWORD in the environment (the same value the server has)
// every browser context signs in through the form first. Without it the run only works against a server whose gate
// is off: local development with no password set.
const PASSWORD = process.env.GUIDE_PASSWORD ?? '';
const signIn = async (ctx) => {
  if (!PASSWORD) return;
  const p = await ctx.newPage();
  await p.goto(BASE + '/login', { waitUntil: 'load' });
  await p.fill('#guide-password', PASSWORD);
  await Promise.all([p.waitForURL((u) => u.pathname !== '/login'), p.click('button[type=submit]')]);
  await p.close();
};
if (PASSWORD) {
  const anon = await Promise.all(['/', '/tokens.json', '/tokens.css'].map((p) => fetch(BASE + p, { redirect: 'manual' }).then((r) => r.status)));
  if (anon.every((s) => s !== 200)) pass(`signed out: page and token files are blocked (${anon.join(', ')})`); else fail(`signed out: something is reachable (${anon.join(', ')})`);
}

const browser = await chromium.launch();
for (const vp of VIEWPORTS) {
  for (const theme of THEMES) {
    const ctx = await browser.newContext({ ...vp.opts, acceptDownloads: true });
    await signIn(ctx);
    await ctx.addInitScript((t) => { try { localStorage.setItem('mba-platform-theme', t); } catch { /* blocked */ } }, theme);
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('dialog', (d) => d.accept());
    const tag = `${vp.id}-${theme}`;

    for (const [name, path] of PAGES) {
      errors.length = 0;
      await page.goto(BASE + path, { waitUntil: 'load' });
      await settle(page);
      const t = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
      if (t !== theme) fail(`${tag} ${name}: theme is ${t}`);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (over > 0) fail(`${tag} ${name}: horizontal scroll ${over}px`); else pass(`${tag} ${name}: no horizontal scroll`);
      if (name === 'make') await page.waitForSelector('[data-testid="make-canvas"][data-ready="true"]', { timeout: 15000 });
      await fullShot(page, join(OUT, `${tag}-${name}.jpg`));
      if (errors.length) fail(`${tag} ${name}: console errors ${JSON.stringify(errors)}`); else pass(`${tag} ${name}: no console errors`);
    }

    // Overview: add a goal, reload, check it stayed, then reset.
    if (theme === 'light') {
      await page.goto(BASE + '/', { waitUntil: 'load' });
      await settle(page);
      await page.getByRole('button', { name: 'Add a goal' }).first().click();
      await page.fill('#goal-1-name', 'Win 12 new owner clients');
      await page.fill('#goal-1-target', '12 clients');
      await page.fill('#goal-1-current', '4 clients');
      await page.fill('#goal-1-progress', '33');
      await page.fill('#goal-1-due', 'End of 2027');
      await page.getByRole('button', { name: 'Save goal' }).click();
      await page.reload({ waitUntil: 'load' });
      await settle(page);
      const kept = await page.locator('[data-testid="goal"]').first().innerText();
      if (kept.includes('Win 12 new owner clients') && kept.includes('33%')) pass(`${tag} goal edit persists after reload`); else fail(`${tag} goal edit lost: ${kept}`);
      // The goal now shows in an audience's goal picker.
      await page.locator('[data-audience="owners"] button', { hasText: 'Edit' }).click();
      await page.selectOption('#goal-owners', 'goal-1');
      await page.locator('[data-audience="owners"] button', { hasText: 'Save' }).click();
      const serves = await page.locator('[data-audience="owners"]').innerText();
      if (serves.includes('Win 12 new owner clients')) pass(`${tag} audience linked to the goal`); else fail(`${tag} audience goal link missing`);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(200);
      await fullShot(page, join(OUT, `${tag}-overview-goal-edited.jpg`));
      const dl = page.waitForEvent('download');
      await page.getByRole('button', { name: 'Export' }).click();
      const file = await dl;
      await file.saveAs(join(OUT, 'exports', `${tag}-overview-edits.json`));
      const exported = JSON.parse(readFileSync(join(OUT, 'exports', `${tag}-overview-edits.json`), 'utf8'));
      if (exported.goals[0].name === 'Win 12 new owner clients') pass(`${tag} export JSON carries the edit`); else fail(`${tag} export JSON missing the edit`);
      await page.getByRole('button', { name: 'Reset to defaults' }).click();
      await page.waitForTimeout(200);
      const empty = await page.locator('[data-testid="goal"]').first().getAttribute('data-empty');
      if (empty === 'true') pass(`${tag} reset restores the defaults`); else fail(`${tag} reset did not clear the goal`);
      await page.reload({ waitUntil: 'load' });
      const empty2 = await page.locator('[data-testid="goal"]').first().getAttribute('data-empty');
      if (empty2 === 'true') pass(`${tag} reset survives reload`); else fail(`${tag} reset lost on reload`);
    }

    // Make: one MBA post and one MBA Systems post, exported as PNG.
    await page.goto(BASE + '/make?audience=architects', { waitUntil: 'load' });
    await page.waitForSelector('[data-testid="make-canvas"][data-ready="true"]', { timeout: 15000 });
    const mbaCases = [['geometric-crop', 'Square', 'Nothing left unchecked.', 1080, 1080], ['outlined-mark', 'Portrait', 'Full Support.', 1080, 1350]];
    for (const [tpl, fmt, head, w, h] of mbaCases) {
      await page.click(`[data-template="${tpl}"]`);
      await page.getByRole('radio', { name: fmt, exact: true }).click();
      await page.fill('[data-testid="make-headline"]', head);
      await page.waitForFunction((d) => document.querySelector('[data-testid="make-canvas"]')?.getAttribute('data-design') === d, `mba:${tpl}:${fmt.toLowerCase()}`);
      await page.waitForTimeout(300);
      const dl = page.waitForEvent('download');
      await page.click('[data-testid="make-export"]');
      const f = await dl;
      const dest = join(OUT, 'exports', `${tag}-${f.suggestedFilename()}`);
      await f.saveAs(dest);
      const s = pngSize(dest);
      if (s.w === w && s.h === h) pass(`${tag} MBA ${tpl} exported ${s.w}x${s.h}`); else fail(`${tag} MBA ${tpl} size ${s.w}x${s.h}`);
    }
    await page.locator('#make-preview').scrollIntoViewIfNeeded();
    await page.screenshot({ path: join(OUT, `${tag}-make-mba.jpg`), fullPage: false, type: 'jpeg', quality: 85 });

    await page.getByRole('radio', { name: 'MBA Systems' }).click();
    const sysCases = [['iso-cover', 'Portrait', 1080, 1350], ['slate-report', 'Square', 1080, 1080]];
    for (const [tpl, fmt, w, h] of sysCases) {
      await page.click(`[data-template="${tpl}"]`);
      await page.getByRole('radio', { name: fmt, exact: true }).click();
      await page.waitForFunction((d) => document.querySelector('[data-testid="make-canvas"]')?.getAttribute('data-design') === d, `systems:${tpl}:${fmt.toLowerCase()}`);
      await page.waitForTimeout(300);
      const dl = page.waitForEvent('download');
      await page.click('[data-testid="make-export"]');
      const f = await dl;
      const dest = join(OUT, 'exports', `${tag}-${f.suggestedFilename()}`);
      await f.saveAs(dest);
      const s = pngSize(dest);
      if (s.w === w && s.h === h) pass(`${tag} Systems ${tpl} exported ${s.w}x${s.h}`); else fail(`${tag} Systems ${tpl} size ${s.w}x${s.h}`);
    }
    await page.locator('#make-preview').scrollIntoViewIfNeeded();
    await page.screenshot({ path: join(OUT, `${tag}-make-systems.jpg`), fullPage: false, type: 'jpeg', quality: 85 });
    if (errors.length) fail(`${tag} make flow: console errors ${JSON.stringify(errors)}`); else pass(`${tag} make flow: no console errors`);
    await ctx.close();
  }
}
await browser.close();
const failed = results.filter((r) => !r.ok);
writeFileSync(join(OUT, 'verify-results.json'), JSON.stringify({ base: BASE, passed: results.length - failed.length, failed: failed.length, results }, null, 2));
console.log(`\n${results.length - failed.length} passed, ${failed.length} failed. Renders in ${OUT}`);
process.exit(failed.length ? 1 : 0);
