# AGENTS.md: Shipwrecks Index (Wreck Index)

Rules for any agent (Claude, Gemini, other). Shared project knowledge, pipelines and tool gotchas live in **https://github.com/mac9001/agent-code** (start with its `AGENTS.md`, then `docs/sites/`). This file holds only what is specific to this repo.

## Working rules
- One open PR per repo: add to it instead of opening new ones, push rarely (every push triggers a build). Tell Maciej when the batch is ready; do not merge unless he says so.
- No secrets in git. Ask before spending credits, posting socially, or changing domains/DNS.
- Future AI/media assets: **dark ocean backgrounds**, **no baked-in words** (English names only), and inspect generated images by eye before publishing.

## This repo
Normalized global atlas of 100 iconic ocean, sea, and Great Lakes shipwrecks. Vite + React + TypeScript + `d3-geo`/`topojson-client`/`world-atlas`, deployed as static assets on Cloudflare Workers (`wrangler.jsonc`, `previews: {}`).
- Hub id: `shipwrecks`
- Package & Worker name: `wreck-index`
- Default `SITE_URL`: `https://wreckindex.mainindex.fun`
- Target R2 bucket: `wreck-index-media` (CDN: `https://wreck.mainindex.fun`, pending provisioning & DNS approval)

## Commands
`npm run db`, `dev`, `typecheck`, `lint`, `test`, `build`. Per-route OG/Twitter tags, canonicals, `sitemap.xml`, `robots.txt`, `404.html`, and JSON-LD `@graph` (`Article`, `FAQPage`, depth-4 `BreadcrumbList`) are generated in `scripts/prerender.mjs`.

## Dataset & Schema
Normalized CSV seeds live under `db/seed/`:
- `basins.csv` (8 ocean/sea/freshwater basins)
- `vessel_classes.csv` (9 vessel classes)
- `causes.csv` (7 causes of loss)
- `eras.csv` (6 historical eras)
- `statuses.csv` (5 wreck preservation/discovery statuses)
- `wrecks.csv` (100 ranked wrecks with origin/wreck coordinates, depth, length, tonnage, casualties, survivors, protection flag, voyage & discovery notes)
- `wreck_crosslinks.csv` (verified cross-index links to Military Index, Deep Sea Creatures Index, and Landmark Index)

`scripts/build-db.mjs` enforces foreign keys and `CHECK` constraints via Node 22 `node:sqlite`, computes depth/length/casualty rankings, and outputs `db/wrecks.sqlite` and `src/data/wrecks.json`.

## Env
Build-time env: `SITE_URL`, `GTM_ID`, `GA_ID`, `ADSENSE_CLIENT`, `VITE_CONTACT_EMAIL`, `VITE_MEDIA_URL`, `VITE_MILITARY_SITE_URL`, `VITE_DEEPSEA_SITE_URL`, `VITE_LANDMARK_SITE_URL`.
`src/lib/media.ts` returns `null` when `VITE_MEDIA_URL` is unset so zero broken `<img>` or `<video>` tags render prior to R2 provisioning.
About, Contact, Privacy, and Terms pages are included for AdSense readiness.
