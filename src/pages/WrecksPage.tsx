import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaqAccordion } from '../components/FaqAccordion';
import { ResponsiveTable } from '../components/ResponsiveTable';
import { WreckCard } from '../components/WreckCard';
import { dataset, formatDepthShort, formatLengthShort, formatNumber } from '../data/db';
import { HOME_FAQS } from '../data/prose';

type SortKey = 'rank' | 'deepest' | 'shallowest' | 'deadliest' | 'longest' | 'oldest' | 'newest' | 'name';

export function WrecksPage() {
  const uid = useId();
  const [query, setQuery] = useState('');
  const [basinId, setBasinId] = useState('all');
  const [classId, setClassId] = useState('all');
  const [causeId, setCauseId] = useState('all');
  const [eraId, setEraId] = useState('all');
  const [statusId, setStatusId] = useState('all');
  const [protectedOnly, setProtectedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortKey>('rank');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = dataset.wrecks.filter((w) => {
      if (basinId !== 'all' && w.basin_id !== basinId) return false;
      if (classId !== 'all' && w.vessel_class_id !== classId) return false;
      if (causeId !== 'all' && w.cause_id !== causeId) return false;
      if (eraId !== 'all' && w.era_id !== eraId) return false;
      if (statusId !== 'all' && w.status_id !== statusId) return false;
      if (protectedOnly && !w.unesco_or_protected) return false;
      if (q) {
        const hay = `${w.name} ${w.basin_name} ${w.origin_name} ${w.destination_name} ${w.summary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      if (sortBy === 'deepest') return b.depth_m - a.depth_m || a.rank - b.rank;
      if (sortBy === 'shallowest') return a.depth_m - b.depth_m || a.rank - b.rank;
      if (sortBy === 'deadliest') return b.lives_lost - a.lives_lost || a.rank - b.rank;
      if (sortBy === 'longest') return b.length_m - a.length_m || a.rank - b.rank;
      if (sortBy === 'oldest') return a.sank_year - b.sank_year || a.rank - b.rank;
      if (sortBy === 'newest') return b.sank_year - a.sank_year || a.rank - b.rank;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return a.rank - b.rank;
    });
  }, [query, basinId, classId, causeId, eraId, statusId, protectedOnly, sortBy]);

  return (
    <div className="container page-flow">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Wreck Index</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">All Shipwrecks</span>
      </nav>

      <header className="group-header">
        <p className="eyebrow">Complete Directory &middot; {dataset.counts.wrecks} Vessels</p>
        <h1>All Shipwrecks Directory</h1>
        <p className="hero-lead">
          Filter all 100 profiled ocean, sea, and Great Lakes wrecks by basin, vessel class, cause of loss, historical
          era, discovery status, or war-grave/UNESCO protection—then toggle cleanly between visual hull cards and a
          sticky-header responsive comparison table.
        </p>
      </header>

      <section className="filter-panel" aria-label="Filter shipwrecks">
        <div className="search-toolbar">
          <label htmlFor={`${uid}-q`} className="visually-hidden">
            Search shipwrecks
          </label>
          <input
            id={`${uid}-q`}
            type="search"
            className="search-input"
            placeholder="Search ship name, origin port, basin, or detail..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />

          <label htmlFor={`${uid}-sort`} className="visually-hidden">
            Sort shipwrecks
          </label>
          <select
            id={`${uid}-sort`}
            className="select-input"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
          >
            <option value="rank">Sort: Atlas Rank</option>
            <option value="deepest">Sort: Deepest First</option>
            <option value="shallowest">Sort: Shallowest First</option>
            <option value="deadliest">Sort: Greatest Loss of Life</option>
            <option value="longest">Sort: Longest Hull</option>
            <option value="oldest">Sort: Oldest Loss</option>
            <option value="newest">Sort: Most Recent</option>
            <option value="name">Sort: A–Z Name</option>
          </select>

          <div className="mode-switcher" role="group" aria-label="View mode">
            <button
              type="button"
              className={`tab-btn ${viewMode === 'grid' ? 'active' : ''}`}
              aria-pressed={viewMode === 'grid'}
              onClick={() => setViewMode('grid')}
            >
              Cards
            </button>
            <button
              type="button"
              className={`tab-btn ${viewMode === 'table' ? 'active' : ''}`}
              aria-pressed={viewMode === 'table'}
              onClick={() => setViewMode('table')}
            >
              Table
            </button>
          </div>
        </div>

        <div className="filter-row">
          <select
            aria-label="Filter by basin"
            className="select-input"
            value={basinId}
            onChange={(e) => setBasinId(e.target.value)}
          >
            <option value="all">All Basins ({dataset.counts.basins})</option>
            {dataset.basins.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>

          <select
            aria-label="Filter by vessel class"
            className="select-input"
            value={classId}
            onChange={(e) => setClassId(e.target.value)}
          >
            <option value="all">All Classes ({dataset.counts.vessel_classes})</option>
            {dataset.vessel_classes.map((vc) => (
              <option key={vc.id} value={vc.id}>{vc.name}</option>
            ))}
          </select>

          <select
            aria-label="Filter by cause"
            className="select-input"
            value={causeId}
            onChange={(e) => setCauseId(e.target.value)}
          >
            <option value="all">All Causes ({dataset.counts.causes})</option>
            {dataset.causes.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

          <select
            aria-label="Filter by era"
            className="select-input"
            value={eraId}
            onChange={(e) => setEraId(e.target.value)}
          >
            <option value="all">All Eras ({dataset.counts.eras})</option>
            {dataset.eras.map((e) => (
              <option key={e.id} value={e.id}>{e.name}</option>
            ))}
          </select>

          <select
            aria-label="Filter by status"
            className="select-input"
            value={statusId}
            onChange={(e) => setStatusId(e.target.value)}
          >
            <option value="all">All Statuses ({dataset.counts.statuses})</option>
            {dataset.statuses.map((st) => (
              <option key={st.id} value={st.id}>{st.name}</option>
            ))}
          </select>

          <label className="checkbox-label" htmlFor={`${uid}-prot`}>
            <input
              id={`${uid}-prot`}
              type="checkbox"
              className="brand-checkbox"
              checked={protectedOnly}
              onChange={(e) => setProtectedOnly(e.target.checked)}
            />
            <span>Protected only ({dataset.counts.protected})</span>
          </label>
        </div>

        <p className="results-meta">
          Showing <strong>{filtered.length}</strong> of {dataset.counts.wrecks} shipwrecks.
        </p>
      </section>

      {viewMode === 'grid' ? (
        <section className="wreck-grid" aria-label="Filtered shipwrecks grid">
          {filtered.map((w) => (
            <WreckCard key={w.id} wreck={w} />
          ))}
        </section>
      ) : (
        <ResponsiveTable
          caption={`Filtered directory showing ${filtered.length} shipwrecks`}
          headers={['Vessel', 'Basin', 'Class', 'Cause', 'Lost', 'Depth', 'Length', 'Fatalities']}
          rows={filtered.map((w) => ({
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
      )}

      <article className="editorial-card">
        <h2>Navigating the Global Shipwreck Taxonomy</h2>
        <p>
          Every wreck in this directory links five orthogonal maritime classifications inside a normalized SQLite
          schema: marine basin, vessel class, cause of loss, historical era, and discovery or protection status. Filter
          to shallow diveable wrecks to compare famous scuba museums such as SS Thistlegorm, USAT Liberty, Fujikawa
          Maru, and MS Zenobia, or sort deepest-first to trace World War II naval losses along the Philippine Trench
          and South Atlantic abyssal plain.
        </p>
        <p>
          Need side-by-side ocean depth bars and hull metrics? Open the <Link to="/compare/">Wreck Comparer</Link> to
          plot any two vessels together on a linear or logarithmic scale, or dive straight into the eight curated{' '}
          <Link to="/lists/">Top 10 Lists</Link>.
        </p>
      </article>

      <FaqAccordion items={HOME_FAQS} />
    </div>
  );
}
