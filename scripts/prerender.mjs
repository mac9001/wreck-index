import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const SSR_OUT = path.join(ROOT, 'dist-ssr');
const SITE_URL = (process.env.SITE_URL || 'https://wreckindex.mainindex.fun').replace(/\/$/, '');
const GTM_ID = process.env.GTM_ID || '';
const GA_ID = process.env.GA_ID || '';
const ADSENSE_CLIENT = process.env.ADSENSE_CLIENT || '';

function headExtra() {
  const out = [];
  if (GTM_ID) {
    out.push(
      `<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');</script>`
    );
  }
  if (GA_ID) {
    out.push(`<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>`);
    out.push(
      `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');</script>`
    );
  }
  if (ADSENSE_CLIENT) {
    out.push(
      `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}" crossorigin="anonymous"></script>`
    );
  }
  return out.join('\n    ');
}

const BODY_EXTRA = GTM_ID
  ? `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_ID}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`
  : '';

const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'wrecks.json'), 'utf8'));

await build({
  build: {
    ssr: 'src/entry-server.tsx',
    outDir: 'dist-ssr',
    emptyOutDir: true,
  },
  logLevel: 'silent',
});

const entryUrl = pathToFileURL(path.join(SSR_OUT, 'entry-server.js')).href;
const { render } = await import(entryUrl);
const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');

function escapeHtml(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function fmtDepth(m) {
  const ft = Math.round(m * 3.28084);
  return `${m.toLocaleString('en-US', { maximumFractionDigits: 1 })} m (${ft.toLocaleString('en-US')} ft)`;
}

function fmtLength(m) {
  const ft = Math.round(m * 3.28084);
  return `${m.toLocaleString('en-US', { maximumFractionDigits: 1 })} m (${ft.toLocaleString('en-US')} ft)`;
}

function fmtYear(year) {
  return year < 0 ? `${Math.abs(year)} BCE` : `${year} CE`;
}

function writeRoute(routePath, title, description, extra = {}) {
  const appHtml = render(routePath);
  const canonical = `${SITE_URL}${routePath}`;
  let html = template.replace('<!--app-html-->', appHtml);
  const meta = [
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
  ];
  if (extra.jsonLd) {
    meta.push(
      `<script type="application/ld+json">${JSON.stringify(extra.jsonLd).replaceAll('<', '\\u003c')}</script>`
    );
  }
  html = html.replace('<!--head-extra-->', [...meta, headExtra()].filter(Boolean).join('\n    '));
  html = html.replace('<!--body-extra-->', BODY_EXTRA);
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeHtml(description)}" />\n    <link rel="canonical" href="${escapeHtml(canonical)}" />`
  );
  const rel = routePath === '/' ? 'index.html' : path.join(routePath.slice(1), 'index.html');
  const outPath = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html, 'utf8');
}

const LIST_ROUTES = [
  ['deepest-wrecks', 'Deepest Confirmed Shipwrecks — Top 10 Abyssal Wrecks'],
  ['greatest-loss-of-life', 'Greatest Loss of Life at Sea — Top 10 Maritime Tragedies'],
  ['famous-ocean-liners', 'Famous Ocean Liners & Cruise Ships — Top 10 Wrecks'],
  ['wwii-capital-ships', 'Iconic WWII Capital Ships — Top 10 Battleships & Cruisers'],
  ['great-lakes-wrecks', 'Great Lakes & River Wrecks — Top 10 Freshwater Losses'],
  ['ancient-and-treasure', 'Ancient & Treasure Galleon Wrecks — Top 10 Oldest Losses'],
  ['polar-exploration', 'Polar & High-Latitude Wrecks — Top 10 Arctic & Antarctic Ships'],
  ['shallow-diveable-wrecks', 'Best Shallow Diveable Wrecks — Top 10 Scuba Sites'],
];

const routes = [
  {
    path: '/',
    title: 'Shipwrecks Index (Wreck Index) — World Shipwreck Atlas & Depth Profiles',
    description: `Explore ${data.counts.wrecks} iconic ocean, sea, and Great Lakes shipwrecks across ${data.counts.basins} marine basins with Natural Earth voyage route maps and true-scale depth profiles.`,
  },
  {
    path: '/wrecks/',
    title: 'All Shipwrecks Directory — Wreck Index',
    description: `Filter and sort all ${data.counts.wrecks} shipwrecks by ocean basin, vessel class, cause of loss, historical era, discovery status, depth, length, and lives lost.`,
  },
  {
    path: '/compare/',
    title: 'Compare Any Two Shipwrecks — Wreck Index',
    description: 'Side-by-side ocean depth profile (linear and log scales), hull length, tonnage, casualties, survivors, and discovery gap comparison.',
  },
  {
    path: '/lists/',
    title: 'Top 10 Shipwreck Lists — Wreck Index',
    description: 'Eight curated Top 10 shipwreck rankings covering deepest confirmed wrecks, deadliest sinkings, ocean liners, WWII battleships, Great Lakes freighters, galleons, polar ships, and scuba classics.',
  },
  {
    path: '/about/',
    title: 'About Shipwrecks Index (Wreck Index) — Methodology & Sources',
    description: 'How Wreck Index compiles its normalized SQLite atlas of 100 iconic world shipwrecks, voyage route arcs, and depth profile benchmarks.',
  },
  {
    path: '/contact/',
    title: 'Contact Shipwrecks Index (Wreck Index)',
    description: 'Submit factual corrections, newly confirmed wreck depths, or vessel nominations for Wreck Index.',
  },
  {
    path: '/privacy/',
    title: 'Privacy Policy — Wreck Index',
    description: 'Privacy Policy for Shipwrecks Index (Wreck Index).',
  },
  {
    path: '/terms/',
    title: 'Terms of Use — Wreck Index',
    description: 'Terms of Use for Shipwrecks Index (Wreck Index).',
  },
];

for (const [id, title] of LIST_ROUTES) {
  routes.push({
    path: `/lists/${id}/`,
    title: `${title} | Wreck Index`,
    description: `Explore the ${title} ranking derived from Wreck Index’s normalized database of ${data.counts.wrecks} famous shipwrecks.`,
  });
}

for (const b of data.basins) {
  routes.push({
    path: `/basins/${b.id}/`,
    title: `${b.name} Shipwrecks — Wreck Index`,
    description: b.description,
  });
}

for (const vc of data.vessel_classes) {
  routes.push({
    path: `/classes/${vc.id}/`,
    title: `${vc.name} Shipwrecks — Wreck Index`,
    description: vc.description,
  });
}

for (const c of data.causes) {
  routes.push({
    path: `/causes/${c.id}/`,
    title: `${c.name} Shipwrecks — Wreck Index`,
    description: c.description,
  });
}

for (const e of data.eras) {
  routes.push({
    path: `/eras/${e.id}/`,
    title: `${e.name} Shipwrecks — Wreck Index`,
    description: e.description,
  });
}

for (const st of data.statuses) {
  routes.push({
    path: `/statuses/${st.id}/`,
    title: `${st.name} Shipwrecks — Wreck Index`,
    description: st.description,
  });
}

for (const w of data.wrecks) {
  const faqEntities = [
    {
      '@type': 'Question',
      name: `How deep is the wreck of ${w.name}?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${w.name} rests at approximately ${fmtDepth(w.depth_m)}, ranking #${w.depth_rank} deepest out of ${data.counts.wrecks} vessels in Wreck Index.`,
      },
    },
    {
      '@type': 'Question',
      name: `When and why did ${w.name} sink?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${w.name} was lost on ${w.sank_display} (${fmtYear(w.sank_year)}). Primary loss cause: ${w.cause_name}. ${w.summary}`,
      },
    },
    {
      '@type': 'Question',
      name: `Where is ${w.name} located?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `Its coordinates lie in the ${w.basin_name} basin at ${w.wreck_lat.toFixed(3)}°, ${w.wreck_lon.toFixed(3)}°, departing from ${w.origin_name} bound for ${w.destination_name}.`,
      },
    },
    {
      '@type': 'Question',
      name: `How many lives were lost on ${w.name}?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text:
          w.lives_lost === 0 && w.survivors === 0
            ? 'Exact casualty manifests are unavailable for this ancient or unrecorded-loss vessel.'
            : `Historical records cite roughly ${w.lives_lost.toLocaleString('en-US')} lives lost and ${w.survivors.toLocaleString('en-US')} survivors.`,
      },
    },
    {
      '@type': 'Question',
      name: `When was ${w.name} discovered?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${w.discovered_year !== null ? `Confirmed or rediscovered in ${w.discovered_year}. ` : 'Exact coordinates remain unconfirmed. '}Status: ${w.status_name}. ${w.discovery_note}`,
      },
    },
    {
      '@type': 'Question',
      name: `How long was ${w.name}?`,
      acceptedAnswer: {
        '@type': 'Answer',
        text: `${w.name} measured ${fmtLength(w.length_m)} long (#${w.length_rank} in Wreck Index) with a tonnage figure of ${w.tonnage_label}.`,
      },
    },
  ];

  const breadcrumbItems = [
    { '@type': 'ListItem', position: 1, name: 'Wreck Index', item: `${SITE_URL}/` },
    { '@type': 'ListItem', position: 2, name: w.basin_name, item: `${SITE_URL}/basins/${w.basin_id}/` },
    { '@type': 'ListItem', position: 3, name: w.vessel_class_name, item: `${SITE_URL}/classes/${w.vessel_class_id}/` },
    { '@type': 'ListItem', position: 4, name: w.name, item: `${SITE_URL}/wrecks/${w.id}/` },
  ];

  routes.push({
    path: `/wrecks/${w.id}/`,
    title: `${w.name} — Wreck Depth, Voyage Map, History & Specs | Wreck Index`,
    description: `${w.name} (${w.sank_display}): ${w.vessel_class_name}, depth ${fmtDepth(w.depth_m)}, ${w.cause_name}. ${w.summary}`.slice(0, 160),
    extra: {
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Article',
            headline: `${w.name} Shipwreck Profile`,
            description: w.summary,
            url: `${SITE_URL}/wrecks/${w.id}/`,
            mainEntityOfPage: `${SITE_URL}/wrecks/${w.id}/`,
            publisher: {
              '@type': 'Organization',
              name: 'Shipwrecks Index',
              url: `${SITE_URL}/`,
            },
            about: {
              '@type': 'Place',
              name: w.name,
              geo: {
                '@type': 'GeoCoordinates',
                latitude: w.wreck_lat,
                longitude: w.wreck_lon,
              },
              sameAs: w.wikipedia_slug ? [`https://en.wikipedia.org/wiki/${encodeURIComponent(w.wikipedia_slug)}`] : undefined,
            },
          },
          {
            '@type': 'FAQPage',
            mainEntity: faqEntities,
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: breadcrumbItems,
          },
        ],
      },
    },
  });
}

for (const r of routes) {
  writeRoute(r.path, r.title, r.description, r.extra);
}

fs.copyFileSync(path.join(DIST, 'index.html'), path.join(DIST, '404.html'));
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`, 'utf8');
const sitemapUrls = routes
  .map((r) => `  <url><loc>${escapeHtml(`${SITE_URL}${r.path}`)}</loc></url>`)
  .join('\n');
fs.writeFileSync(
  path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls}\n</urlset>\n`,
  'utf8'
);

fs.rmSync(SSR_OUT, { recursive: true, force: true });
console.log(`Prerendered ${routes.length} routes + sitemap.xml + robots.txt + 404.html.`);
