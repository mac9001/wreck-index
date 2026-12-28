import { Link, useParams } from 'react-router-dom';
import { DepthProfileExplorer } from '../components/DepthProfileExplorer';
import { FaqAccordion } from '../components/FaqAccordion';
import { ResponsiveTable } from '../components/ResponsiveTable';
import { WreckMap } from '../components/WreckMap';
import {
  dataset,
  formatCoords,
  formatDepth,
  formatDepthShort,
  formatLength,
  formatLengthShort,
  formatNumber,
  getCrosslinkSiteLabel,
  getCrosslinkUrl,
  getWreckStandings,
  wrecksMap,
} from '../data/db';
import { buildWreckEditorial, buildWreckFaqs } from '../data/prose';
import { getWreckMedia } from '../lib/media';

export function WreckDetailPage() {
  const { id } = useParams();
  const wreck = id ? wrecksMap.get(id) : undefined;

  if (!wreck) {
    return (
      <div className="container page-flow">
        <div className="not-found">
          <h1>Shipwreck Not Found</h1>
          <p className="muted">We could not locate a vessel matching “{id}” in Wreck Index.</p>
          <Link to="/wrecks/" className="btn-primary">
            Return to All Shipwrecks
          </Link>
        </div>
      </div>
    );
  }

  const standings = getWreckStandings(wreck);
  const editorial = buildWreckEditorial(wreck);
  const faqs = buildWreckFaqs(wreck);
  const media = getWreckMedia(wreck.id);

  const basinPeers = dataset.wrecks.filter((w) => w.basin_id === wreck.basin_id);
  const classPeers = dataset.wrecks
    .filter((w) => w.vessel_class_id === wreck.vessel_class_id && w.id !== wreck.id)
    .sort((a, b) => Math.abs(a.depth_m - wreck.depth_m) - Math.abs(b.depth_m - wreck.depth_m))
    .slice(0, 6);

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Wreck Index</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/basins/${wreck.basin_id}/`}>{wreck.basin_name}</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/classes/${wreck.vessel_class_id}/`}>{wreck.vessel_class_name}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{wreck.name}</span>
      </nav>

      <section className="detail-hero">
        <div className="detail-badge-panel">
          <span className="detail-rank">#{wreck.rank}</span>
          {media ? (
            <img src={media.image} alt={`${wreck.name} visual illustration`} className="detail-media-img" />
          ) : (
            <svg viewBox="0 0 64 64" width="72" height="72" aria-hidden="true">
              <circle cx="32" cy="32" r="26" fill="#071016" stroke="#b8894f" strokeWidth="2" />
              <circle cx="32" cy="32" r="21" stroke="#22d3ee" strokeWidth="1" strokeOpacity="0.45" strokeDasharray="3 3" />
              <circle cx="32" cy="17" r="4" stroke="#22d3ee" strokeWidth="2.4" fill="none" />
              <path d="M32 21V47" stroke="#eef6f9" strokeWidth="3" strokeLinecap="round" />
              <path d="M22 28H42" stroke="#b8894f" strokeWidth="2.8" strokeLinecap="round" />
              <path d="M18 37C18 45 24 49 32 49C40 49 46 45 46 37" stroke="#22d3ee" strokeWidth="2.8" fill="none" strokeLinecap="round" />
            </svg>
          )}
          <span className="depth-badge mono">{formatDepthShort(wreck.depth_m)}</span>
          <span className="pill-tag bronze-pill">{editorial.zone.label}</span>
          {wreck.unesco_or_protected && <span className="pill-tag protected-pill">Protected Site</span>}
        </div>

        <div className="detail-main">
          <p className="eyebrow">
            {wreck.basin_name} &middot; Lost {wreck.sank_display}
          </p>
          <h1>{wreck.name}</h1>
          <div className="detail-pills">
            <Link to={`/classes/${wreck.vessel_class_id}/`} className="pill-tag link-pill">
              {wreck.vessel_class_name}
            </Link>
            <Link to={`/causes/${wreck.cause_id}/`} className="pill-tag link-pill">
              {wreck.cause_name}
            </Link>
            <Link to={`/eras/${wreck.era_id}/`} className="pill-tag link-pill">
              {wreck.era_name}
            </Link>
            <Link to={`/statuses/${wreck.status_id}/`} className="pill-tag link-pill bronze-pill">
              {wreck.status_name}
            </Link>
          </div>
          <p className="detail-lead">{wreck.summary}</p>
          <dl className="spec-grid">
            <div>
              <dt>Seabed Depth</dt>
              <dd className="mono">{formatDepth(wreck.depth_m)}</dd>
            </div>
            <div>
              <dt>Hull Length</dt>
              <dd className="mono">{formatLength(wreck.length_m)}</dd>
            </div>
            <div>
              <dt>Tonnage / Disp.</dt>
              <dd className="mono">{wreck.tonnage_label}</dd>
            </div>
            <div>
              <dt>Wreck Coordinates</dt>
              <dd className="mono">{formatCoords(wreck.wreck_lat, wreck.wreck_lon)}</dd>
            </div>
            <div>
              <dt>Lives Lost / Saved</dt>
              <dd className="mono">
                {formatNumber(wreck.lives_lost)} / {formatNumber(wreck.survivors)}
              </dd>
            </div>
            <div>
              <dt>Discovery Year</dt>
              <dd className="mono">
                {wreck.discovered_year !== null ? wreck.discovered_year : 'Unlocated'}
                {' · '}
                <a
                  href={`https://en.wikipedia.org/wiki/${encodeURIComponent(wreck.wikipedia_slug)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Wikipedia &nearr;
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="standings-grid" aria-label="Global rankings">
        <Link to="/lists/deepest-wrecks/" className="standing-tile">
          <span>Depth Rank</span>
          <strong>#{standings.depthRank}</strong>
          <small>deepest of {dataset.counts.wrecks}</small>
        </Link>
        <Link to="/lists/famous-ocean-liners/" className="standing-tile">
          <span>Length Rank</span>
          <strong>#{standings.lengthRank}</strong>
          <small>{formatLengthShort(wreck.length_m)} hull</small>
        </Link>
        <Link to="/lists/greatest-loss-of-life/" className="standing-tile">
          <span>Casualty Rank</span>
          <strong>#{standings.lossRank}</strong>
          <small>{formatNumber(wreck.lives_lost)} lives lost</small>
        </Link>
        <Link to="/lists/ancient-and-treasure/" className="standing-tile">
          <span>Age Rank</span>
          <strong>#{standings.ageRank}</strong>
          <small>oldest to newest</small>
        </Link>
        <Link to={`/basins/${wreck.basin_id}/`} className="standing-tile">
          <span>Basin Rank</span>
          <strong>
            #{standings.basinRank}/{standings.basinTotal}
          </strong>
          <small>in {wreck.basin_name}</small>
        </Link>
        <Link to={`/classes/${wreck.vessel_class_id}/`} className="standing-tile">
          <span>Class Rank</span>
          <strong>
            #{standings.classRank}/{standings.classTotal}
          </strong>
          <small>length in class</small>
        </Link>
      </section>

      <DepthProfileExplorer wrecks={[wreck]} />

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Voyage &amp; Resting Site</p>
            <h2>Great-Circle Route &amp; Basin Peers</h2>
          </div>
          <Link to="/compare/">Compare with another wreck &rarr;</Link>
        </div>
        <WreckMap wrecks={basinPeers} focusWreck={wreck} defaultZoom showVoyageStrip />
      </section>

      <article className="editorial-card">
        <p className="eyebrow">Historical &amp; Oceanographic Dossier</p>
        <h2>Final Voyage, Sinking &amp; Underwater Preservation</h2>
        <p>{editorial.voyageSummary}</p>
        <p>{editorial.humanTollNote}</p>
        <h3>Depth Environment &amp; Scale</h3>
        <p>{editorial.depthContext}</p>
        <p>{editorial.scaleContext}</p>
        <h3>Discovery &amp; Survey Record</h3>
        <p>{editorial.discoveryContext}</p>
        <h3>{editorial.labels.vesselClass} Characteristics</h3>
        <p>{editorial.classGuide.overview}</p>
        <p>{editorial.classGuide.engineering}</p>
        <h3>Cause of Loss: {editorial.labels.cause}</h3>
        <p>{editorial.causeGuide}</p>
        <h3>{editorial.labels.era} Context</h3>
        <p>{editorial.eraGuide}</p>
        <h3>Basin Setting: {editorial.labels.basin}</h3>
        <p>{editorial.basinGuide.overview}</p>
        <p>{editorial.basinGuide.environment}</p>
        <h3>Status &amp; Protection: {editorial.labels.status}</h3>
        <p>{editorial.statusGuide}</p>
      </article>

      {classPeers.length > 0 && (
        <section className="section-block">
          <div className="section-head">
            <div>
              <p className="eyebrow">Comparative Peers</p>
              <h2>Similar-Depth {wreck.vessel_class_name} Wrecks</h2>
            </div>
            <Link to={`/classes/${wreck.vessel_class_id}/`}>View all in class &rarr;</Link>
          </div>
          <ResponsiveTable
            caption={`Comparison of ${wreck.vessel_class_name} shipwrecks near ${formatDepthShort(wreck.depth_m)} depth`}
            headers={['Vessel', 'Basin', 'Lost', 'Cause', 'Depth', 'Length', 'Fatalities']}
            rows={classPeers.map((p) => ({
              key: p.id,
              header: <Link to={`/wrecks/${p.id}/`}>{p.name}</Link>,
              numericIndices: [4, 5, 6],
              cells: [
                <Link key="basin" to={`/basins/${p.basin_id}/`}>{p.basin_name}</Link>,
                <span key="lost" className="mono">{p.sank_display}</span>,
                p.cause_name,
                <span key="d" className="mono">{formatDepthShort(p.depth_m)}</span>,
                <span key="l" className="mono">{formatLengthShort(p.length_m)}</span>,
                <span key="loss" className="mono">{formatNumber(p.lives_lost)}</span>,
              ],
            }))}
          />
        </section>
      )}

      {wreck.crosslinks.length > 0 && (
        <section className="section-block">
          <p className="eyebrow">Network Connections</p>
          <h2>Related Entries Across mainindex.fun</h2>
          <div className="cross-grid">
            {wreck.crosslinks.map((x) => (
              <a
                key={`${x.target_site}-${x.target_slug}`}
                href={getCrosslinkUrl(x.target_site, x.target_slug)}
                target="_blank"
                rel="noreferrer"
                className="cross-card"
              >
                <span className="pill-tag">{getCrosslinkSiteLabel(x.target_site)}</span>
                <h3>{x.target_name} &nearr;</h3>
                <p className="muted">{x.relation_note}</p>
              </a>
            ))}
          </div>
        </section>
      )}

      <FaqAccordion heading={`${wreck.name} — Frequently Asked Questions`} items={faqs} />
    </div>
  );
}
