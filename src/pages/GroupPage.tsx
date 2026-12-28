import { Link, useParams } from 'react-router-dom';
import { FaqAccordion } from '../components/FaqAccordion';
import { ResponsiveTable } from '../components/ResponsiveTable';
import { WreckCard } from '../components/WreckCard';
import { WreckMap } from '../components/WreckMap';
import {
  basinsMap,
  causesMap,
  dataset,
  erasMap,
  formatDepthShort,
  formatLengthShort,
  formatNumber,
  statusesMap,
  vesselClassesMap,
} from '../data/db';
import { buildGroupEditorial, buildGroupFaqs, buildGroupStats, type GroupKind } from '../data/prose';

export function GroupPage({ kind }: { kind: GroupKind }) {
  const { id } = useParams();

  let title = '';
  let eyebrow = '';
  let description = '';
  let items = dataset.wrecks;
  let peers: Array<{ id: string; name: string; href: string }> = [];

  if (kind === 'basin') {
    const b = id ? basinsMap.get(id) : undefined;
    if (!b) return <NotFound label="basin" id={id} />;
    title = b.name;
    eyebrow = 'Ocean & Freshwater Basin';
    description = b.description;
    items = dataset.wrecks.filter((w) => w.basin_id === b.id);
    peers = dataset.basins.filter((x) => x.id !== b.id).map((x) => ({
      id: x.id,
      name: x.name,
      href: `/basins/${x.id}/`,
    }));
  } else if (kind === 'class') {
    const vc = id ? vesselClassesMap.get(id) : undefined;
    if (!vc) return <NotFound label="vessel class" id={id} />;
    title = vc.name;
    eyebrow = 'Vessel Class';
    description = vc.description;
    items = dataset.wrecks.filter((w) => w.vessel_class_id === vc.id);
    peers = dataset.vessel_classes.filter((x) => x.id !== vc.id).map((x) => ({
      id: x.id,
      name: x.name,
      href: `/classes/${x.id}/`,
    }));
  } else if (kind === 'cause') {
    const c = id ? causesMap.get(id) : undefined;
    if (!c) return <NotFound label="cause of loss" id={id} />;
    title = c.name;
    eyebrow = 'Cause of Loss';
    description = c.description;
    items = dataset.wrecks.filter((w) => w.cause_id === c.id);
    peers = dataset.causes.filter((x) => x.id !== c.id).map((x) => ({
      id: x.id,
      name: x.name,
      href: `/causes/${x.id}/`,
    }));
  } else if (kind === 'era') {
    const e = id ? erasMap.get(id) : undefined;
    if (!e) return <NotFound label="historical era" id={id} />;
    title = e.name;
    eyebrow = 'Historical Era';
    description = e.description;
    items = dataset.wrecks.filter((w) => w.era_id === e.id);
    peers = dataset.eras.filter((x) => x.id !== e.id).map((x) => ({
      id: x.id,
      name: x.name,
      href: `/eras/${x.id}/`,
    }));
  } else {
    const st = id ? statusesMap.get(id) : undefined;
    if (!st) return <NotFound label="status" id={id} />;
    title = st.name;
    eyebrow = 'Discovery & Preservation Status';
    description = st.description;
    items = dataset.wrecks.filter((w) => w.status_id === st.id);
    peers = dataset.statuses.filter((x) => x.id !== st.id).map((x) => ({
      id: x.id,
      name: x.name,
      href: `/statuses/${x.id}/`,
    }));
  }

  const sortedItems = [...items].sort((a, b) => b.depth_m - a.depth_m || a.rank - b.rank);
  const stats = buildGroupStats(sortedItems);
  const paragraphs = buildGroupEditorial(kind, id ?? '', title, sortedItems);
  const faqs = buildGroupFaqs(kind, title, sortedItems);

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Wreck Index</Link>
        <span aria-hidden="true">/</span>
        <Link to="/wrecks/">Shipwrecks</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{title}</span>
      </nav>

      <header className="group-header">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title} Shipwrecks</h1>
        <p className="hero-lead">{description}</p>
        <dl className="hero-stats">
          <div>
            <dt>Wrecks</dt>
            <dd>{stats.count}</dd>
          </div>
          <div>
            <dt>Max Depth</dt>
            <dd>{formatDepthShort(stats.maxDepth)}</dd>
          </div>
          <div>
            <dt>Avg Depth</dt>
            <dd>{formatDepthShort(stats.avgDepth)}</dd>
          </div>
          <div>
            <dt>Protected</dt>
            <dd>{stats.protectedCount}</dd>
          </div>
          <div>
            <dt>Lives Lost</dt>
            <dd>{formatNumber(stats.totalLost)}</dd>
          </div>
        </dl>
      </header>

      <section className="section-block">
        <WreckMap
          wrecks={sortedItems}
          focusWreck={sortedItems.length === 1 ? sortedItems[0] : undefined}
          defaultZoom={kind === 'basin'}
          height={380}
        />
      </section>

      <section className="wreck-grid">
        {sortedItems.map((w) => (
          <WreckCard key={w.id} wreck={w} />
        ))}
      </section>

      <ResponsiveTable
        caption={`${title} shipwrecks ranked by depth`}
        headers={['Vessel', 'Basin', 'Class', 'Cause', 'Lost', 'Depth', 'Length', 'Fatalities']}
        rows={sortedItems.map((w) => ({
          key: w.id,
          header: <Link to={`/wrecks/${w.id}/`}>{w.name}</Link>,
          numericIndices: [5, 6, 7],
          cells: [
            <Link key="basin" to={`/basins/${w.basin_id}/`}>{w.basin_name}</Link>,
            w.vessel_class_name,
            w.cause_name,
            <span key="lost" className="mono">{w.sank_display}</span>,
            <span key="depth" className="mono">{formatDepthShort(w.depth_m)}</span>,
            <span key="len" className="mono">{formatLengthShort(w.length_m)}</span>,
            <span key="loss" className="mono">{formatNumber(w.lives_lost)}</span>,
          ],
        }))}
      />

      <article className="editorial-card">
        <h2>Maritime History &amp; Environment Overview</h2>
        {paragraphs.map((p, idx) => (
          <p key={idx}>{p}</p>
        ))}
      </article>

      <FaqAccordion items={faqs} />

      {peers.length > 0 && (
        <section className="section-block">
          <h2>Explore Related Categories</h2>
          <div className="pill-rail">
            {peers.map((p) => (
              <Link key={p.id} to={p.href} className="pill-tag link-pill">
                {p.name}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function NotFound({ label, id }: { label: string; id?: string }) {
  return (
    <div className="container page-flow">
      <div className="not-found">
        <h1>Category Not Found</h1>
        <p className="muted">No {label} matched “{id}” in Wreck Index.</p>
        <Link to="/wrecks/" className="btn-primary">
          Browse All Shipwrecks
        </Link>
      </div>
    </div>
  );
}
