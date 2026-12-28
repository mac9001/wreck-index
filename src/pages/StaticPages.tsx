import { Link } from 'react-router-dom';
import { FaqAccordion } from '../components/FaqAccordion';
import { dataset } from '../data/db';

const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL ?? 'maciej.ciupa@dinoindex.fun';

const ABOUT_FAQS = [
  {
    q: 'Why include ancient wooden vessels and unlocated wrecks alongside steel icons?',
    a: 'Bronze Age trade hulls like Uluburun and unlocated treasures like Flor de la Mar illustrate the full 3,300-year arc of maritime navigation, archaeology, and modern sonar exploration alongside 20th-century icons like RMS Titanic.',
  },
  {
    q: 'How are depth benchmarks chosen in the Depth Profile Explorer?',
    a: 'Benchmarks anchor underwater depth against familiar human and engineering scales: recreational scuba limit (40 m), Statue of Liberty (93 m), Eiffel Tower (330 m), nuclear submarine operating depth (450 m), Burj Khalifa (828 m), RMS Titanic (3,800 m), and USS Samuel B. Roberts (6,895 m).',
  },
];

const CONTACT_FAQS = [
  {
    q: 'Can I submit newly surveyed wreck depths or discovery updates?',
    a: `Yes. Email ${CONTACT_EMAIL} with the vessel name, updated depth or coordinates, and a link to an oceanographic survey, naval archive, UNESCO report, or peer-reviewed paper.`,
  },
  {
    q: 'Does Wreck Index issue diving permits or salvage clearance?',
    a: 'No. Wreck Index is an independent educational reference project. Always verify permit, war-grave, and marine-park rules directly with national maritime heritage authorities before diving.',
  },
];

export function AboutPage() {
  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Wreck Index</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">About</span>
      </nav>
      <article className="legal-card">
        <h1>About Shipwrecks Index (Wreck Index)</h1>
        <p>
          Shipwrecks Index (Wreck Index) is an open-data maritime atlas cataloging{' '}
          <strong>{dataset.counts.wrecks} iconic ocean, sea, and Great Lakes shipwrecks</strong> across{' '}
          <strong>{dataset.counts.basins} marine basins</strong>,{' '}
          <strong>{dataset.counts.vessel_classes} vessel classes</strong>, and{' '}
          <strong>{dataset.counts.eras} historical eras</strong>. Part of the{' '}
          <a href="https://mainindex.fun">mainindex.fun</a> reference network, the site pairs historical rigor with
          interactive visual depth tools and zero paywalls.
        </p>

        <h2>Normalized Relational Database</h2>
        <p>
          Rather than embedding static copy inside templates, Wreck Index compiles normalized CSV seed files under{' '}
          <code>db/seed/</code> into a relational SQLite database (<code>db/wrecks.sqlite</code>) using Node.js native{' '}
          <code>node:sqlite</code> with foreign-key and numeric range checks enforced on every build. Verified
          cross-index links connect key shipwrecks to Military Index warships/submarines, Deep Sea Creatures Index
          bathypelagic fauna, and World Landmarks memorials ({dataset.counts.crosslinks} total crosslinks).
        </p>

        <h2>Measurement &amp; Coordinate Conventions</h2>
        <p>
          Historical maritime sources report vessel size differently across centuries: naval combatants use standard
          displacement tonnage, passenger liners and freighters use Gross Register Tonnage (GRT) or Gross Tonnage (GT),
          and wooden sailing vessels cite estimated burthen. Each record preserves its exact unit label while storing
          hull length and seabed depth in meters alongside Imperial conversions. Where an exact wreck hull remains
          unlocated (such as Flor de la Mar or SS Waratah), status is explicitly tagged <em>Location Approximate</em>{' '}
          and excluded from confirmed depth record rankings.
        </p>

        <h2>Voyage Arcs &amp; Depth Profile Explorer</h2>
        <p>
          Every wreck dossier plots a geodesic great-circle path connecting its last departure origin port to the
          documented loss coordinates using Natural Earth public-domain geometry via <code>d3-geo</code>. These arcs
          provide rapid geographic orientation and do not reconstruct exact storm detours or evasive naval tracks.
          Beneath the map, our interactive SVG Depth Profile Explorer scales linearly or logarithmically so shallow
          reef wrecks and near-hadal destroyers read with equal clarity.
        </p>

        <h2>Sources &amp; Ongoing Review</h2>
        <p>
          Core dates, coordinates, casualty estimates, and discovery histories synthesize published oceanographic
          expeditions (including NOAA, Woods Hole, Endurance22, Parks Canada, and Caladan Oceanic surveys), naval
          historical dictionaries, UNESCO underwater heritage records, and Wikipedia reference summaries. Corrections
          and suggestions are welcomed via the <Link to="/contact/">Contact page</Link>.
        </p>
      </article>
      <FaqAccordion items={ABOUT_FAQS} />
    </div>
  );
}

export function ContactPage() {
  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Wreck Index</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Contact</span>
      </nav>
      <article className="legal-card">
        <h1>Contact Wreck Index</h1>
        <p>
          Wreck Index welcomes factual corrections, newly published AUV/ROV depth measurements, archaeological
          discovery confirmations, war-grave status updates, and nominations for future vessels across all eight ocean,
          sea, and freshwater basins. Because underwater exploration continually reveals new wrecks—such as Endurance
          (2022) and USS Samuel B. Roberts (2022)—community reports help keep our dataset accurate.
        </p>

        <h2>Direct Channels</h2>
        <ul>
          <li>
            Email: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </li>
          <li>
            Network Hub:{' '}
            <a href="https://mainindex.fun" target="_blank" rel="noreferrer">
              mainindex.fun &nearr;
            </a>
          </li>
          <li>
            GitHub:{' '}
            <a href="https://github.com/mac9001" target="_blank" rel="noreferrer">
              github.com/mac9001 &nearr;
            </a>
          </li>
        </ul>

        <h2>Helpful Details for Data Corrections</h2>
        <p>
          When submitting a correction, please include the vessel name, the exact attribute in question (depth in
          meters, hull length, displacement/GRT, loss date, discovery year, casualty count, or coordinates), and a link
          to an official naval archive, oceanographic expedition release, heritage agency register, or academic paper.
          Clear citations allow edits to be validated cleanly inside our CSV seeds and rebuilt through automated SQLite
          constraints and Vitest data checks.
        </p>

        <h2>Cross-Index Links &amp; Licensing</h2>
        <p>
          Wreck Index links outward to companion sites across <a href="https://mainindex.fun">mainindex.fun</a>,
          including Military Index, Deep Sea Creatures Index, and World Landmarks. Educators, dive clubs, maritime
          museums, and editors who spot complementary relationships—such as naval vessel classes linked to historic
          losses or abyssal species inhabiting wreck trenches—are encouraged to share suggestions by email or GitHub.
          For privacy or MIT-license software questions, please consult our <Link to="/privacy/">Privacy Policy</Link>{' '}
          and <Link to="/terms/">Terms of Use</Link>.
        </p>

        <h2>Response Expectations &amp; Archive Scope</h2>
        <p>
          Because Wreck Index is maintained asynchronously as an open-data educational atlas, factual corrections are
          reviewed in periodic release batches alongside automated SQLite schema validation and full static-site
          rebuilds. Please note that we cannot verify salvage ownership claims, organize dive charters, grant
          permission to enter protected war graves, or locate personal family records beyond published naval manifests
          and public museum archives.
        </p>
      </article>
      <FaqAccordion items={CONTACT_FAQS} />
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Wreck Index</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Privacy Policy</span>
      </nav>
      <article className="legal-card">
        <h1>Privacy Policy</h1>
        <p><em>Last updated: December 2026.</em></p>
        <p>
          Shipwrecks Index (Wreck Index) is a static educational reference site operated inside the{' '}
          <a href="https://mainindex.fun">mainindex.fun</a> network. Visitors do not need accounts, logins, or personal
          submissions to browse shipwreck profiles, Natural Earth voyage maps, Top 10 rankings, comparison tools, or
          depth profiles.
        </p>

        <h2>Local Browser Processing</h2>
        <p>
          All directory searches, taxonomy filters, map zoom toggles, Linear/Log scale switches, and side-by-side wreck
          comparisons run locally inside your browser using bundled static JSON data. No filter queries, selected
          ships, or comparison settings are transmitted to or stored on any Wreck Index backend server.
        </p>

        <h2>Hosting &amp; Infrastructure Telemetry</h2>
        <p>
          Wreck Index is served via Cloudflare static assets. Like standard web hosts, Cloudflare processes routine
          network request metadata (IP address, requested path, user agent, referrer, and edge cache status) solely to
          route traffic, prevent abuse, and maintain reliable HTTPS delivery.
        </p>

        <h2>Optional Analytics &amp; Advertising</h2>
        <p>
          On deployments where optional third-party analytics or advertising integrations are enabled via build-time
          environment variables—such as Google Tag Manager, Google Analytics 4, or Google AdSense—those providers may
          set cookies or record aggregated page metrics under Google’s published privacy policies and applicable
          regional consent controls. You may clear cookies or block third-party tracking at any time in browser
          settings.
        </p>

        <h2>External Links &amp; Data Inquiries</h2>
        <p>
          Wreck dossiers link to Wikipedia, OpenStreetMap, and sibling sites within the mainindex.fun network, each
          governed by its own privacy terms. Wreck Index does not sell visitor data, build behavioral user profiles, or
          operate user-submitted comment databases. Depending on your jurisdiction—including GDPR in the European
          Economic Area and UK, or CCPA in California—you may request access to or deletion of any direct email
          correspondence you have sent to us by writing to{' '}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> or reviewing contact options on our{' '}
          <Link to="/contact/">Contact page</Link>.
        </p>

        <h2>Policy Updates</h2>
        <p>
          We may revise this Privacy Policy periodically if new static visualization tools, optional consent-managed
          analytics services, or media hosting providers (such as Cloudflare R2 image delivery) are introduced. Any
          material changes will be reflected by updating the &ldquo;Last updated&rdquo; date at the top of this page.
        </p>
      </article>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Wreck Index</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Terms of Use</span>
      </nav>
      <article className="legal-card">
        <h1>Terms of Use</h1>
        <p><em>Last updated: December 2026.</em></p>
        <p>
          By accessing Shipwrecks Index (Wreck Index), you agree that all historical summaries, coordinates, depth
          charts, Top 10 rankings, and comparison tools are provided strictly for general educational and informational
          purposes on an &ldquo;as is&rdquo; basis without warranties of completeness, navigational accuracy, or
          continuous availability.
        </p>

        <h2>Navigation, Diving &amp; Heritage Disclaimer</h2>
        <p>
          Wreck Index is <strong>not</strong> a nautical chart, hydrographic notice, dive safety plan, or legal salvage
          clearance. Real-world seabed depths, currents, visibility, unexploded ordnance hazards, structural collapse
          risks, and protected war-grave boundaries vary significantly and evolve over time. Never rely on these
          coordinates for marine navigation, wreck penetration, or commercial salvage—always verify official guidance
          with coast guards, hydrographic offices, and heritage regulators.
        </p>

        <h2>Software License &amp; Data Attribution</h2>
        <p>
          Original application source code is released under the MIT License (see <code>LICENSE</code>). Compiled
          factual entries synthesize public historical records, oceanographic expedition reports, and UNESCO
          documentation, while vector coastlines derive from Natural Earth public-domain geometry bundled via{' '}
          <code>world-atlas</code>. Outbound links connect to Wikipedia, OpenStreetMap, and sibling sites under their
          own respective licenses and terms.
        </p>

        <h2>Acceptable Use &amp; Updates</h2>
        <p>
          Educational linking, classroom citation, museum reference use, and normal personal browsing are warmly
          welcomed. Automated scraping that disrupts hosting availability, misrepresents compiled reference tables as
          certified hydrographic charts, or removes original attribution notices is prohibited. If you spot a factual
          discrepancy in coordinates, depth measurements, or casualty estimates, please share a source-backed update
          via email or GitHub so the underlying CSV seeds can be improved for everyone.
        </p>

        <h2>Limitation of Liability &amp; Third-Party Content</h2>
        <p>
          To the fullest extent permitted by applicable law, Shipwrecks Index and its contributors disclaim liability
          for any loss, damage, maritime incident, or dive injury arising from reliance on reference figures or maps
          published on this site. External websites linked from individual dossiers—including Wikipedia, OpenStreetMap,
          and companion mainindex.fun indexes—operate independently under their own editorial policies, copyrights, and
          terms of service. Continued use of Wreck Index following posted revisions constitutes acceptance of updated
          terms. Questions may be directed to our <Link to="/contact/">Contact page</Link>.
        </p>
      </article>
    </div>
  );
}
