# MBA Engineers Brand Platform

The MBA Engineers brand in three screens: Overview (what MBA stands for, who it talks to, its goals and where it can win), Make (a social post maker built on MBA's templates, photos and words) and Library (logo, colour, type, imagery, voice, files, the MBA Systems sub-brand and the files AI tools read).

## Where things live

- `platform.json` picks the instance (`mba`). `brands/mba.config.json` holds names, the studio credit (`studio_credit`, shown in the rail and the standards file), the platform theme, fonts and storage keys.
- `brand/mba-brand.json` is the brand, as data, with the Figma frame behind every value. `brand/mba-demo.json` holds the Overview and Make defaults (audiences, empty goals, the placeholder market map, example drafts).
- `npm run brand` (also run before every build) writes `app/tokens.css`, `public/tokens.*`, `public/mba.standards.md`, the palette files, the generated half of `brand/pack/`, `lib/instance.json` and the download pack `public/assets/mba-brand-pack.zip` (not committed).
- `brand/source/` holds the logo, graphic and MBA Systems SVGs exported from Figma. `python3 scripts/make-logo-files.py` (needs ImageMagick) writes every colourway as SVG and PNG into `public/assets/`.
- `brand/pack/` is the AI-ready brand pack (CLAUDE.md, BRAND.md, tokens, voice, visual, logos, gaps).

## Pages

- `/` Overview. Goals, positioning, audience messages and the market map are editable in the browser (localStorage, with Export and Reset). Defaults come from `brand/mba-demo.json`.
- `/make` Social post maker: brand (MBA or MBA Systems), audience, goal, format, template, words, image, live preview and PNG export. Templates are drawn on a canvas in `lib/creator.ts`.
- `/library`, `/library/guidelines`, `/library/systems`, `/library/files`, `/library/agents`.

## Stack and checks

Next.js 16 App Router (read `node_modules/next/dist/docs` before changing Next code; see AGENTS.md), Tailwind v4 CSS-first, TypeScript. Every route sits behind a shared password (see Access); `noindex` headers and metadata keep it out of search.

- `npm run build`, `npm run lint`, `npm test`.
- `node scripts/verify.mjs` runs the Playwright pass (desktop and phone, light and dark) against a running server and writes screenshots. Against a server with the gate on, run it with the same `GUIDE_PASSWORD` in the environment so it can sign in.

## Access

Every route sits behind one shared password: the pages, the files in `public/` (`mba.standards.md`, `tokens.json`, `tokens.css`, the brand pack, everything under `/assets/`), API routes and the image optimiser. `proxy.ts` checks every request; `lib/gate.ts` holds the logic.

- Set `GUIDE_PASSWORD` in the host's environment (Vercel: Production and Preview) and, if you want the gate locally, in a gitignored `.env.local`. It is read on the server only and is never committed, sent to the browser or logged.
- Unset in production: the site fails closed. Every page goes to `/login`, which says "This guide is not set up yet", and every file answers 503.
- Unset in local development: the site is open and the server prints one line saying the gate is off.
- Sign in at `/login`. The cookie (`guide_access`, httpOnly, 30 days) holds a signed token, never the password. Changing `GUIDE_PASSWORD` signs everyone out.
- Sign out by opening `/logout`.
- Left open, because the sign-in page needs them: `/login`, `/login/enter`, `/logout`, `/favicon.svg`, the platform fonts under `/fonts/` (open-licence stand-ins) and the hashed build files under `/_next/static/`.
- A script or an agent that reads a file signs in first: POST `password=<value>` as a form to `/login/enter`, keep the `guide_access` cookie from the response and send it with each request. Without it, files answer 401.

## Fonts

MBA's typefaces are Aeonik and Aeonik Fono (CoType, commercial). No font files for them ship here. The platform uses Figtree and DM Mono (SIL Open Font License) as the closest free stand-ins.
