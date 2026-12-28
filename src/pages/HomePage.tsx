import { Link } from 'react-router-dom';
import { DepthProfileExplorer } from '../components/DepthProfileExplorer';
import { FaqAccordion } from '../components/FaqAccordion';
import { WreckCard } from '../components/WreckCard';
import { WreckMap } from '../components/WreckMap';
import {
  dataset,
  formatDepthShort,
  formatNumber,
  getGlobalAverages,
  wrecksMap,
} from '../data/db';
import { WRECK_LISTS } from '../data/lists';
import { HOME_FAQS } from '../data/prose';

export function HomePage() {
  const featured = dataset.wrecks.slice(0, 9);
  const globalAvg = getGlobalAverages();
  const deepest = [...dataset.wrecks]
    .filter((w) => w.status_id !== 'location-approximate')
    .sort((a, b) => b.depth_m - a.depth_m || a.rank - b.rank)
    .slice(0, 5);
  const deadliest = [...dataset.wrecks]
    .sort((a, b) => b.lives_lost - a.lives_lost || a.rank - b.rank)
    .slice(0, 5);
  const titanic = wrecksMap.get('rms-titanic')!;
  const sammyB = wrecksMap.get('uss-samuel-b-roberts')!;

  return (
    <div className="container page-flow">
      <section className="hero-card">
        <p className="eyebrow">Global Maritime Wreck Atlas &middot; 100 Famous Vessels</p>
        <h1>Shipwrecks Index</h1>
        <p className="hero-lead">
          Explore 100 iconic ocean, sea, and Great Lakes shipwrecks across {dataset.counts.basins} marine basins—from
          Bronze Age amphora traders and Spanish treasure galleons to RMS Titanic, Bismarck, SS Edmund Fitzgerald, and
          USS Samuel B. Roberts. Every dossier pairs Natural Earth great-circle voyage maps with a true-scale ocean
          depth profile explorer.
        </p>
        <div className="hero-actions">
          <Link to="/wrecks/" className="btn-primary">
            Browse All 100 Wrecks
          </Link>
          <Link to="/lists/" className="btn-secondary">
            Explore Top 10 Lists
          </Link>
          <Link to="/compare/" className="btn-secondary">
            Compare Two Wrecks
          </Link>
        </div>
        <dl className="hero-stats">
          <div>
            <dt>Shipwrecks</dt>
            <dd>{dataset.counts.wrecks}</dd>
          </div>
          <div>
            <dt>Ocean Basins</dt>
            <dd>{dataset.counts.basins}</dd>
          </div>
          <div>
            <dt>Max Depth</dt>
            <dd>{formatDepthShort(globalAvg.maxDepth)}</dd>
          </div>
          <div>
            <dt>Protected Sites</dt>
            <dd>{dataset.counts.protected}</dd>
          </div>
          <div>
            <dt>Cross-Links</dt>
            <dd>{dataset.counts.crosslinks}</dd>
          </div>
        </dl>
      </section>

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Interactive World Map</p>
            <h2>Global Distribution of Historic Shipwrecks</h2>
          </div>
          <p className="muted">
            Select any dot to open its dossier. Bronze-ringed pins indicate protected war graves or UNESCO sites.
          </p>
        </div>
        <WreckMap wrecks={dataset.wrecks} height={440} defaultZoom={false} />
      </section>

      <DepthProfileExplorer
        wrecks={[titanic, sammyB]}
        defaultScale="linear"
        heading="Showcase Profile: Titanic vs. USS Samuel B. Roberts"
      />

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Flagship Vessels</p>
            <h2>Most Iconic Shipwrecks in History</h2>
          </div>
          <Link to="/wrecks/">View full 100-wreck directory &rarr;</Link>
        </div>
        <div className="wreck-grid">
          {featured.map((w) => (
            <WreckCard key={w.id} wreck={w} />
          ))}
        </div>
      </section>

      <section className="split-lists">
        <div className="panel-card">
          <p className="eyebrow">Extreme Depth</p>
          <h2>Deepest Confirmed Wrecks</h2>
          <ol className="rank-list">
            {deepest.map((w) => (
              <li key={w.id}>
                <Link to={`/wrecks/${w.id}/`}>{w.name}</Link>
                <span className="mono cyan-text">{formatDepthShort(w.depth_m)}</span>
              </li>
            ))}
          </ol>
          <p className="panel-link">
            <Link to="/lists/deepest-wrecks/">Open full Top 10 Deepest list &rarr;</Link>
          </p>
        </div>
        <div className="panel-card">
          <p className="eyebrow">Maritime Toll</p>
          <h2>Greatest Loss of Life</h2>
          <ol className="rank-list">
            {deadliest.map((w) => (
              <li key={w.id}>
                <Link to={`/wrecks/${w.id}/`}>{w.name}</Link>
                <span className="mono bronze-text">{formatNumber(w.lives_lost)} lost</span>
              </li>
            ))}
          </ol>
          <p className="panel-link">
            <Link to="/lists/greatest-loss-of-life/">Open full Deadliest Sinkings list &rarr;</Link>
          </p>
        </div>
      </section>

      <section className="section-block">
        <div className="section-head">
          <div>
            <p className="eyebrow">Curated Rankings</p>
            <h2>Eight Top 10 Shipwreck Lists</h2>
          </div>
          <Link to="/lists/">See all lists &rarr;</Link>
        </div>
        <div className="taxonomy-grid">
          {WRECK_LISTS.map((list) => (
            <Link key={list.id} to={`/lists/${list.id}/`} className="taxonomy-tile">
              <span className="eyebrow">{list.eyebrow}</span>
              <h3>{list.shortTitle}</h3>
              <p className="muted">{list.shortDesc}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="section-block">
        <p className="eyebrow">Browse By Geography</p>
        <h2>Eight Ocean, Sea &amp; Freshwater Basins</h2>
        <div className="taxonomy-grid">
          {dataset.basins.map((b) => {
            const count = dataset.wrecks.filter((w) => w.basin_id === b.id).length;
            return (
              <Link key={b.id} to={`/basins/${b.id}/`} className="taxonomy-tile">
                <span className="mono muted">{count} wrecks</span>
                <h3>{b.name}</h3>
                <p className="muted">{b.description}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="section-block">
        <p className="eyebrow">Browse By Hull Design</p>
        <h2>Nine Vessel Classes</h2>
        <div className="taxonomy-grid">
          {dataset.vessel_classes.map((vc) => {
            const count = dataset.wrecks.filter((w) => w.vessel_class_id === vc.id).length;
            return (
              <Link key={vc.id} to={`/classes/${vc.id}/`} className="taxonomy-tile">
                <span className="mono muted">{count} wrecks</span>
                <h3>{vc.name}</h3>
                <p className="muted">{vc.description}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="split-lists">
        <div className="panel-card">
          <p className="eyebrow">Loss Mechanism</p>
          <h2>Browse By Cause of Loss</h2>
          <div className="pill-rail" style={{ marginTop: '0.9rem' }}>
            {dataset.causes.map((c) => {
              const count = dataset.wrecks.filter((w) => w.cause_id === c.id).length;
              return (
                <Link key={c.id} to={`/causes/${c.id}/`} className="pill-tag link-pill">
                  {c.name} ({count})
                </Link>
              );
            })}
          </div>
        </div>
        <div className="panel-card">
          <p className="eyebrow">Timeline &amp; Condition</p>
          <h2>Eras &amp; Discovery Status</h2>
          <div className="pill-rail" style={{ marginTop: '0.9rem' }}>
            {dataset.eras.map((e) => {
              const count = dataset.wrecks.filter((w) => w.era_id === e.id).length;
              return (
                <Link key={e.id} to={`/eras/${e.id}/`} className="pill-tag link-pill">
                  {e.name} ({count})
                </Link>
              );
            })}
          </div>
          <div className="pill-rail" style={{ marginTop: '0.65rem' }}>
            {dataset.statuses.map((st) => {
              const count = dataset.wrecks.filter((w) => w.status_id === st.id).length;
              return (
                <Link key={st.id} to={`/statuses/${st.id}/`} className="pill-tag link-pill bronze-pill">
                  {st.name} ({count})
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <article className="editorial-card">
        <p className="eyebrow">Reference Methodology</p>
        <h2>How Shipwreck Depth, Preservation &amp; Maritime Law Intersect</h2>
        <p>
          Every sunken hull marks an exact intersection of human navigation, naval engineering, oceanography, and sea
          law. Shallow reef wrecks inside the 0–40 m sunlit zone rapidly transform into teeming artificial coral
          gardens accessible to divers—yet face intense storm surge, corrosion, and looting. By contrast, deep-water
          battleships, ocean liners, and submarines lying below 3,000 m sit beneath hundreds of atmospheres of pressure
          in near-freezing water where rusticles form slowly over decades and only specialized AUVs or submersibles can
          visit.
        </p>
        <p>
          Wreck Index compiles 100 landmark vessels inside a single normalized SQLite database averaging{' '}
          {formatDepthShort(globalAvg.avgDepth)} resting depth and {globalAvg.avgLength} m hull length, documenting{' '}
          {formatNumber(dataset.counts.total_lives_lost)} cumulative historical fatalities across over three millennia
          of seafaring. Every record connects cleanly to Natural Earth great-circle voyage maps, verified cross-links
          across the mainindex.fun network, and open-data depth benchmarks built for historians, divers, students, and
          curious explorers.
        </p>
      </article>

      <FaqAccordion items={HOME_FAQS} />
    </div>
  );
}
