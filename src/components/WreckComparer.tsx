import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  dataset,
  formatDepth,
  formatLength,
  formatNumber,
  formatSankYear,
  wrecksMap,
} from '../data/db';
import { DepthProfileExplorer } from './DepthProfileExplorer';

interface Props {
  initialA?: string;
  initialB?: string;
}

export function WreckComparer({
  initialA = 'rms-titanic',
  initialB = 'uss-samuel-b-roberts',
}: Props) {
  const [slugA, setSlugA] = useState(initialA);
  const [slugB, setSlugB] = useState(initialB);
  const uid = useId();

  const sortedOptions = [...dataset.wrecks].sort((a, b) => a.name.localeCompare(b.name));
  const wreckA = wrecksMap.get(slugA) ?? dataset.wrecks[0];
  const wreckB = wrecksMap.get(slugB) ?? dataset.wrecks[11];

  const maxDepth = Math.max(wreckA.depth_m, wreckB.depth_m, 1);
  const maxLength = Math.max(wreckA.length_m, wreckB.length_m, 1);
  const maxTonnage = Math.max(wreckA.displacement_or_tonnage, wreckB.displacement_or_tonnage, 1);
  const maxLoss = Math.max(wreckA.lives_lost, wreckB.lives_lost, 1);

  return (
    <div className="comparer-stack">
      <div className="comparer-controls panel-card">
        <div className="control-group">
          <label htmlFor={`${uid}-a`}>Vessel A (Cyan)</label>
          <select
            id={`${uid}-a`}
            className="select-input"
            value={wreckA.id}
            onChange={(e) => setSlugA(e.target.value)}
          >
            {sortedOptions.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name} ({formatSankYear(w.sank_year)})
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          className="btn-secondary swap-btn"
          onClick={() => {
            setSlugA(wreckB.id);
            setSlugB(wreckA.id);
          }}
        >
          Swap &#8646;
        </button>

        <div className="control-group">
          <label htmlFor={`${uid}-b`}>Vessel B (Bronze)</label>
          <select
            id={`${uid}-b`}
            className="select-input"
            value={wreckB.id}
            onChange={(e) => setSlugB(e.target.value)}
          >
            {sortedOptions.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name} ({formatSankYear(w.sank_year)})
              </option>
            ))}
          </select>
        </div>
      </div>

      <DepthProfileExplorer
        wrecks={[wreckA, wreckB]}
        heading={`Depth Comparison: ${wreckA.name} vs. ${wreckB.name}`}
      />

      <section className="panel-card compare-bars-card">
        <h2>Head-to-Head Metrics</h2>
        <div className="metric-bars-list">
          <CompareRow
            label="Wreck Depth"
            valA={formatDepth(wreckA.depth_m)}
            valB={formatDepth(wreckB.depth_m)}
            pctA={(wreckA.depth_m / maxDepth) * 100}
            pctB={(wreckB.depth_m / maxDepth) * 100}
          />
          <CompareRow
            label="Hull Length"
            valA={formatLength(wreckA.length_m)}
            valB={formatLength(wreckB.length_m)}
            pctA={(wreckA.length_m / maxLength) * 100}
            pctB={(wreckB.length_m / maxLength) * 100}
          />
          <CompareRow
            label="Displacement / Tonnage"
            valA={wreckA.tonnage_label}
            valB={wreckB.tonnage_label}
            pctA={(wreckA.displacement_or_tonnage / maxTonnage) * 100}
            pctB={(wreckB.displacement_or_tonnage / maxTonnage) * 100}
          />
          <CompareRow
            label="Lives Lost"
            valA={formatNumber(wreckA.lives_lost)}
            valB={formatNumber(wreckB.lives_lost)}
            pctA={(wreckA.lives_lost / maxLoss) * 100}
            pctB={(wreckB.lives_lost / maxLoss) * 100}
          />
        </div>
      </section>

      <section className="compare-summary-grid">
        {[wreckA, wreckB].map((w, idx) => (
          <article key={w.id} className="panel-card compare-detail-card">
            <p className="eyebrow">{idx === 0 ? 'Vessel A · Cyan' : 'Vessel B · Bronze'}</p>
            <h3>
              <Link to={`/wrecks/${w.id}/`}>{w.name}</Link>
            </h3>
            <p className="muted">{w.summary}</p>
            <dl className="spec-grid">
              <div>
                <dt>Sank</dt>
                <dd>{w.sank_display}</dd>
              </div>
              <div>
                <dt>Discovered</dt>
                <dd className="mono">{w.discovered_year ?? 'Unlocated'}</dd>
              </div>
              <div>
                <dt>Basin</dt>
                <dd>{w.basin_name}</dd>
              </div>
              <div>
                <dt>Class</dt>
                <dd>{w.vessel_class_name}</dd>
              </div>
              <div>
                <dt>Cause</dt>
                <dd>{w.cause_name}</dd>
              </div>
              <div>
                <dt>Survivors</dt>
                <dd className="mono">{formatNumber(w.survivors)}</dd>
              </div>
            </dl>
            <Link to={`/wrecks/${w.id}/`} className="btn-secondary">
              Open {w.name} Dossier &rarr;
            </Link>
          </article>
        ))}
      </section>
    </div>
  );
}

function CompareRow({
  label,
  valA,
  valB,
  pctA,
  pctB,
}: {
  label: string;
  valA: string;
  valB: string;
  pctA: number;
  pctB: number;
}) {
  return (
    <div className="compare-bar-row">
      <div className="compare-bar-head">
        <span className="mono cyan-text">{valA}</span>
        <strong>{label}</strong>
        <span className="mono bronze-text">{valB}</span>
      </div>
      <div className="dual-bar-track">
        <div className="bar-half bar-left">
          <div className="bar-fill bar-cyan" style={{ inlineSize: `${Math.max(2, pctA)}%` }} />
        </div>
        <div className="bar-half bar-right">
          <div className="bar-fill bar-bronze" style={{ inlineSize: `${Math.max(2, pctB)}%` }} />
        </div>
      </div>
    </div>
  );
}
