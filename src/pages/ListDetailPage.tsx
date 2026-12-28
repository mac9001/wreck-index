import { Link, useParams } from 'react-router-dom';
import { FaqAccordion } from '../components/FaqAccordion';
import { ResponsiveTable } from '../components/ResponsiveTable';
import { WreckCard } from '../components/WreckCard';
import { WreckMap } from '../components/WreckMap';
import { formatDepthShort, formatLengthShort } from '../data/db';
import { formatListMetric, getListWrecks, listsMap, WRECK_LISTS } from '../data/lists';

export function ListDetailPage() {
  const { id } = useParams<{ id: string }>();
  const list = id ? listsMap.get(id) : undefined;
  const wrecks = id ? getListWrecks(id) : [];

  if (!list || !wrecks.length) {
    return (
      <div className="container page-flow">
        <div className="not-found">
          <h1>List Not Found</h1>
          <Link to="/lists/" className="btn-primary">Browse All Top 10 Lists</Link>
        </div>
      </div>
    );
  }

  const faqs = [
    {
      q: `Which shipwreck ranks #1 in ${list.title}?`,
      a: `${wrecks[0].name} (${wrecks[0].basin_name}) leads ${list.title} with ${list.metricLabel.toLowerCase()} of ${formatListMetric(wrecks[0], list.metricKey)}.`,
    },
    {
      q: `How is ${list.title} sorted?`,
      a: list.methodology,
    },
    {
      q: `Which basins appear in ${list.title}?`,
      a: `This collection spans ${new Set(wrecks.map((w) => w.basin_name)).size} basins: ${[...new Set(wrecks.map((w) => w.basin_name))].join(', ')}.`,
    },
  ];

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Wreck Index</Link>
        <span aria-hidden="true">/</span>
        <Link to="/lists/">Top 10 Lists</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{list.title}</span>
      </nav>

      <header className="group-header">
        <p className="eyebrow">{list.eyebrow}</p>
        <h1>{list.title}</h1>
        <p className="hero-lead">{list.shortDesc}</p>
      </header>

      <section className="editorial-card">
        <h2>Historical &amp; Oceanographic Context</h2>
        {list.intro.map((para) => (
          <p key={para}>{para}</p>
        ))}
        <p className="muted"><strong>Methodology:</strong> {list.methodology}</p>
      </section>

      <section className="section-block">
        <h2>Ranked Comparison Table</h2>
        <ResponsiveTable
          caption={`${list.title} — ranked specifications`}
          headers={['Vessel', '#', 'Basin', 'Class', list.metricLabel, 'Depth', 'Length', 'Lost']}
          rows={wrecks.map((w, idx) => ({
            key: w.id,
            header: <Link to={`/wrecks/${w.id}/`}>{w.name}</Link>,
            numericIndices: [1, 4, 5, 6],
            cells: [
              <span key="idx" className="mono">{idx + 1}</span>,
              <Link key="basin" to={`/basins/${w.basin_id}/`}>{w.basin_name}</Link>,
              w.vessel_class_name,
              <span key="metric" className="mono cyan-text">{formatListMetric(w, list.metricKey)}</span>,
              <span key="d" className="mono">{formatDepthShort(w.depth_m)}</span>,
              <span key="l" className="mono">{formatLengthShort(w.length_m)}</span>,
              <span key="sank" className="mono">{w.sank_display}</span>,
            ],
          }))}
        />
      </section>

      <WreckMap wrecks={wrecks} defaultZoom={false} height={380} />

      <section className="section-block">
        <h2>Detailed Wreck Cards</h2>
        <div className="wreck-grid">
          {wrecks.map((w) => (
            <WreckCard key={w.id} wreck={w} />
          ))}
        </div>
      </section>

      <section className="section-block">
        <h2>Explore Other Top 10 Lists</h2>
        <div className="pill-rail">
          {WRECK_LISTS.filter((l) => l.id !== list.id).map((other) => (
            <Link key={other.id} to={`/lists/${other.id}/`} className="pill-tag link-pill">
              {other.title}
            </Link>
          ))}
        </div>
      </section>

      <FaqAccordion items={faqs} />
    </div>
  );
}
