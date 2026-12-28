# Shipwrecks Index (Wreck Index)

Open-data atlas of 100 iconic ocean, sea, and Great Lakes shipwrecks across 8 marine basins, 9 vessel classes, 7 causes of loss, 6 eras, and 5 discovery/preservation statuses. Part of the [mainindex.fun](https://mainindex.fun) reference network.

## Signature Features
- **Depth Profile Explorer** — True-scale vertical SVG depth comparison benchmarking wrecks against scuba depth (`40 m`), Statue of Liberty (`93 m`), Eiffel Tower (`330 m`), nuclear submarine operating depth (`450 m`), Burj Khalifa (`828 m`), RMS Titanic (`3,800 m`), and USS Samuel B. Roberts (`6,895 m`), with linear and logarithmic scale toggles.
- **Natural Earth Voyage Map** — Interactive `d3-geo` + `topojson-client` + `world-atlas` global map plotting great-circle `origin -> wreck` voyage arcs on detail pages and clickable markers across directory and list views.
- **Wreck Comparer** — Side-by-side comparison of any two shipwrecks across depth, length, tonnage/displacement, lives lost, survivors, sinking year, and discovery gap.
- **8 Curated Top 10 Lists** — Deepest Confirmed Shipwrecks, Greatest Loss of Life, Famous Ocean Liners, Iconic WWII Capital Ships, Great Lakes Wrecks, Ancient & Treasure Galleons, Polar & Exploration Wrecks, and Best Shallow Diveable Wrecks.

## Local Development

Requires Node.js 22+ (`node:sqlite`).

```bash
npm install
npm run db
npm run dev
```

## Verification & Build

```bash
npm run db
npm run typecheck
npm run lint
npm run test
npm run build
```

## Media & Environment Variables

Set `VITE_MEDIA_URL` (target CDN: `https://wreck.mainindex.fun` backed by R2 bucket `wreck-index-media`) only after R2 assets are uploaded. When unset, `src/lib/media.ts` returns `null` so pages render crisp SVG hull/depth silhouettes without broken image tags.

## License

MIT — see [LICENSE](LICENSE).
